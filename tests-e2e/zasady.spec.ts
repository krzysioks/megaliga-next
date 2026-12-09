import type { MegaligaRulesCmsType } from '@/db/models/cms/megaliga-rules-cms';
import type { Page } from '@playwright/test';
import type { Collection } from 'mongodb';

import { basename, join } from 'node:path';

import { expect } from '@playwright/test';

import MegaligaRulesCmsModel from '@/db/models/cms/megaliga-rules-cms';
import { CACHE_TAGS } from '@/services/cache/cache.constants';
import { E2E_TEAM_LOGO } from '@/test-config/e2e.constants';
import {
    replaceTrybunaChampion,
    seedTrybunaFixture
} from '@/test-config/trybuna-fixture';
import {
    ZASADY_E2E_CONTENT,
    ZASADY_E2E_MEDIA
} from '@/test-config/zasady-content-fixture';
import { expireCache, test as base } from '@/tests-e2e/e2e-test';

const test = base.extend<{ rules: Collection<MegaligaRulesCmsType> }>({
    rules: async ({ database, request }, provide) => {
        const collection = database.collection<MegaligaRulesCmsType>(
            MegaligaRulesCmsModel.collection.name
        );
        await collection.deleteMany({});
        try {
            await provide(collection);
        } finally {
            await collection.deleteMany({});
            await expireCache({ request, tag: CACHE_TAGS.rulesCms });
        }
    }
});

async function serveZasadyMedia(page: Page) {
    const { audio, video, captions } = ZASADY_E2E_MEDIA;
    for (const url of [audio, video, captions]) {
        const path = join(__dirname, 'fixtures', 'zasady-media', basename(url));
        await page.route(`**${url}`, route => route.fulfill({ path }));
    }
}

test('Should show only the heading when no rules or renderable blocks are available', async ({
    browserErrors,
    page,
    readServerLog,
    request,
    rules
}) => {
    await expireCache({ request, tag: CACHE_TAGS.rulesCms });
    const response = await page.goto('/zasady');
    expect(response?.status()).toBe(200);
    await expect(page.getByRole('main').getByRole('heading')).toHaveText([
        'Zasady'
    ]);
    await expect(page.getByRole('article')).toHaveCount(0);
    await expect(page.locator('[data-slot="skeleton"]')).toHaveCount(0);
    await expect(page.getByRole('contentinfo')).toBeVisible();
    await rules.insertOne({
        content: {
            blocks: [
                { type: 'unsupported', data: {} },
                { type: 'header', data: { level: 8, text: 'Broken header' } },
                { type: 'group', data: { blocks: [{ type: 'invalid' }] } }
            ]
        }
    });
    await expireCache({ request, tag: CACHE_TAGS.rulesCms });
    await page.reload();
    await expect(page.getByRole('article')).toHaveCount(0);
    expect(browserErrors).toEqual({ page: [], console: [] });
    const serverLog = await readServerLog();
    expect(serverLog).not.toContain('Error fetching Zasady content:');
    expect(serverLog).not.toContain('Error fetching rules CMS content:');
});

test('Should render standard CMS blocks without horizontal page overflow', async ({
    browserErrors,
    page,
    request,
    rules
}, testInfo) => {
    await rules.insertOne({ content: ZASADY_E2E_CONTENT });
    await expireCache({ request, tag: CACHE_TAGS.rulesCms });
    const response = await request.get('/zasady');
    expect(response.ok()).toBe(true);
    const html = await response.text();
    expect(html).toContain('>Zasady</h1>');
    expect(html).toContain('Zasady próbne');
    expect(html.indexOf('>Zasady</h1>')).toBeLessThan(
        html.indexOf('Zasady próbne')
    );
    expect(html).toContain('&lt;skład&gt;');
    expect(html).not.toContain('unexpectedCmsScript');

    await page.route(
        'https://www.youtube-nocookie.com/embed/M7lc1UVf-VE',
        route => {
            return route.fulfill({
                contentType: 'text/html; charset=utf-8',
                body: '<p>Osadzona treść fixture</p>'
            });
        }
    );
    await page.route('https://player.vimeo.com/video/76979871', route => {
        return route.fulfill({
            contentType: 'text/html; charset=utf-8',
            body: '<p>Treść Vimeo</p>'
        });
    });
    await serveZasadyMedia(page);
    await page.goto('/zasady');
    const article = page.getByRole('article');
    const documentText = await article.textContent();
    const blockMarkers = [
        'Zasady próbne',
        'Natywna tabela Editor.js',
        'Zażółć',
        'Reguła główna',
        'Punktacja przykładowa',
        'Fair play przede wszystkim.',
        'Tekst na okładce',
        'Ostatnia reguła.'
    ];
    let previousPosition = -1;
    for (const marker of blockMarkers) {
        const position = documentText?.indexOf(marker) ?? -1;
        expect(position).toBeGreaterThan(previousPosition);
        previousPosition = position;
    }
    await expect(
        article.getByRole('heading', { name: 'Zasady próbne' })
    ).toHaveAttribute('id', 'zasady-probne');
    await expect(article.locator('h2 u')).toHaveCSS(
        'color',
        'rgb(34, 104, 191)'
    );
    await expect(article.locator('h2 span[style]')).toHaveCSS(
        'background-color',
        'rgb(255, 255, 255)'
    );
    const formattedParagraph = article
        .getByRole('paragraph')
        .filter({ hasText: 'Zażółć' });
    await expect(formattedParagraph.locator('strong')).toHaveText('Zażółć');
    await expect(formattedParagraph.locator('em')).toHaveText('gęślą');
    await expect(formattedParagraph.locator('mark')).toHaveText('jaźń');
    await expect(formattedParagraph.locator('mark')).toHaveCSS(
        'position',
        'static'
    );
    await expect(formattedParagraph.locator('mark')).toHaveCSS(
        'background-color',
        'rgb(255, 221, 0)'
    );
    await expect(formattedParagraph.locator('del')).toHaveText('stare');
    await expect(formattedParagraph.locator('code')).toHaveText('kod');
    await expect(formattedParagraph.locator('sub')).toHaveText('2');
    await expect(formattedParagraph.locator('sup')).toHaveText('2');
    await expect(formattedParagraph.locator('br')).toHaveCount(1);
    await expect(formattedParagraph).toHaveCSS('text-align', 'center');
    await expect(formattedParagraph).toHaveCSS('font-size', '18px');
    await expect(
        article.getByRole('link', { name: 'Wróć do zasad' })
    ).toHaveAttribute('href', '#zasady-probne');
    await expect(article.locator('ol').first()).toHaveAttribute('start', '3');
    await expect(article.locator('ol').first()).toHaveCSS(
        'list-style-type',
        'upper-roman'
    );
    await expect(article.locator('ol ol li')).toHaveText('Reguła podrzędna');
    await expect(article.locator('ul li')).toHaveText('Przykład listy');
    const table = article.getByRole('table', { name: 'Punktacja przykładowa' });
    await expect(
        table.getByRole('columnheader', { name: 'Drużyna' })
    ).toHaveAttribute('scope', 'col');
    await expect(table.locator('td').nth(1)).toHaveCSS('text-align', 'right');
    await expect(table.locator('tfoot')).toContainText('Łącznie');
    const scrollRegion = article.getByRole('region', {
        name: 'Punktacja przykładowa'
    });
    await scrollRegion.focus();
    await expect(scrollRegion).toBeFocused();
    const lastColumn = table.getByRole('columnheader', { name: 'Pozycja' });
    await expect(lastColumn).not.toBeInViewport();
    await lastColumn.scrollIntoViewIfNeeded();
    await expect(lastColumn).toBeInViewport();
    expect(
        await scrollRegion.evaluate(element => element.scrollLeft)
    ).toBeGreaterThan(0);
    const nativeTable = article.getByRole('region', {
        name: 'Natywna tabela Editor.js'
    });
    await expect(
        nativeTable.getByRole('columnheader', { name: 'Nazwa' })
    ).toBeVisible();
    await expect(
        nativeTable.getByRole('cell', { name: 'Witaj' })
    ).toBeVisible();
    await expect(article.getByRole('blockquote')).toHaveCount(2);
    await expect(article.locator('cite')).toHaveText([
        'Organizator',
        'Zarząd Megaligi'
    ]);
    expect(await article.locator('pre').first().textContent()).toBe(
        '<skład>\n  trener\n</skład>'
    );
    expect(await article.locator('pre').nth(1).textContent()).toBe(
        'Pierwszy wers\n  Drugi wers'
    );
    await expect(article.getByText('Przykładowy wynik 50:40.')).toBeHidden();
    await article.getByText('Pokaż przykład meczu').click();
    await expect(article.getByText('Przykładowy wynik 50:40.')).toBeVisible();
    await expect(article.getByText('Treść otwarta domyślnie.')).toBeVisible();
    const images = article.getByRole('img', { name: /Megaligi/ });
    await expect(images).toHaveCount(5);
    await expect(
        article.getByRole('img', { name: 'Zdalny obraz' })
    ).toHaveCount(0);
    await images.evaluateAll(async elements => {
        await Promise.all(
            elements.map(async element => {
                if (element instanceof HTMLImageElement) {
                    element.loading = 'eager';
                    await element.decode();
                }
            })
        );
    });
    const imageFigure = article.locator('figure').filter({
        has: page.locator('figcaption').filter({ hasText: 'Znak rozgrywek' })
    });
    await expect(imageFigure.locator('figcaption')).toHaveText(
        'Znak rozgrywek'
    );
    const captionedImage = imageFigure.getByRole('img', {
        name: 'Logo Megaligi',
        exact: true
    });
    await expect(captionedImage).toHaveCSS('width', '230px');
    const imageRightOffset = await captionedImage.evaluate(element => {
        const panel = element.closest('article')!;
        const panelRight =
            panel.getBoundingClientRect().right -
            parseFloat(getComputedStyle(panel).paddingRight);
        return panelRight - element.getBoundingClientRect().right;
    });
    expect(imageRightOffset).toBeCloseTo(0, 0);
    const stretched = article.getByRole('img', {
        name: 'Rozciągnięty znak Megaligi'
    });
    expect(
        await stretched.evaluate(image =>
            Math.abs(
                image.getBoundingClientRect().width -
                    image.parentElement!.getBoundingClientRect().width
            )
        )
    ).toBeLessThan(1);
    expect(
        await stretched.evaluate((image: HTMLImageElement) =>
            new URL(image.currentSrc).searchParams.get('url')
        )
    ).toBe(E2E_TEAM_LOGO);
    await expect(article.getByText('Galeria rozgrywek')).toBeVisible();
    const audio = article.locator(
        'audio[aria-label="Instrukcja audio"][controls]'
    );
    await expect
        .poll(() =>
            audio.evaluate((element: HTMLAudioElement) => element.duration)
        )
        .toBe(1);
    const video = article.locator(
        'video[aria-label="Przykładowy film"][controls]'
    );
    await expect(video).toHaveAttribute('poster', E2E_TEAM_LOGO);
    await expect
        .poll(() =>
            video.evaluate((element: HTMLVideoElement) => element.videoWidth)
        )
        .toBe(64);
    await expect(article.locator('track')).toHaveAttribute('srclang', 'pl');
    const youtube = article.locator('iframe[title="Materiał źródłowy"]');
    await youtube.scrollIntoViewIfNeeded();
    await expect(
        youtube.contentFrame().getByText('Osadzona treść fixture')
    ).toBeVisible();
    await expect(youtube).toHaveAttribute('sandbox', /allow-same-origin/);
    const vimeo = article.locator('iframe[title="Materiał Vimeo"]');
    await vimeo.scrollIntoViewIfNeeded();
    await expect(vimeo.contentFrame().getByText('Treść Vimeo')).toBeVisible();
    await expect(article.locator('iframe')).toHaveCount(2);
    await expect(
        article.getByRole('link', { name: 'Materiał źródłowy' })
    ).toHaveAttribute('href', 'https://www.youtube.com/watch?v=M7lc1UVf-VE');
    await expect(
        article.getByRole('link', { name: 'Tylko źródło' })
    ).toHaveAttribute('href', 'https://example.test/zasady');
    await expect(
        article.getByRole('link', { name: 'Nieobsługiwany odtwarzacz' })
    ).toHaveAttribute('href', 'https://example.test/zasady');
    const download = article.getByRole('link', { name: 'Pobierz regulamin' });
    await expect(download).toHaveAttribute('download', 'regulamin.txt');
    await expect(download).toHaveAttribute('href', ZASADY_E2E_MEDIA.download);
    await expect(download.locator('..')).toContainText('(TXT · 128 B)');
    await expect(
        article.getByRole('link', { name: 'Przejdź do początku zasad' })
    ).toHaveAttribute('href', '#zasady-probne');
    await expect(
        article.getByRole('link', { name: 'Przejdź do Trybuny' })
    ).toHaveAttribute('href', '/trybuna');
    const row = article
        .getByRole('paragraph')
        .filter({ hasText: 'Wiersz w grupie' })
        .locator('..');
    await expect(row).toHaveCSS('max-width', '85%');
    await expect(row).toHaveCSS('text-align', 'right');
    const group = row.locator('..');
    await expect(group).toHaveCSS('gap', '8px');
    await expect(group).toHaveCSS('padding', '16px');
    await expect(group).toHaveCSS('background-color', 'rgb(34, 34, 34)');
    await expect(article.getByText('Stos w grupie')).toBeVisible();
    await expect(article.getByText('Tekst obok obrazu')).toBeVisible();
    await expect(article.getByText('Tekst obok dźwięku')).toBeVisible();
    await expect(
        article.locator('audio[aria-label="Dźwięk obok tekstu"][controls]')
    ).toBeVisible();
    await expect(article.getByText('Tekst obok filmu')).toBeVisible();
    await expect(
        article.locator('video[aria-label="Film obok tekstu"][controls]')
    ).toBeVisible();
    await expect(article.getByText('Tekst na okładce')).toBeVisible();
    await expect(article.locator('[aria-hidden=true]').first()).toHaveCSS(
        'opacity',
        '0.6'
    );
    await expect(article.locator('[aria-hidden=true]').first()).toHaveCSS(
        'background-color',
        'rgb(34, 85, 102)'
    );
    await expect(article.getByRole('separator')).toHaveCount(1);
    expect(
        await article
            .locator('[aria-hidden=true]')
            .last()
            .evaluate(spacer => spacer.getBoundingClientRect().height)
    ).toBe(16);
    await expect(article.getByText('Niewspierany blok')).toHaveCount(0);
    const lastRule = article.getByText('Ostatnia reguła.', { exact: false });
    await lastRule.scrollIntoViewIfNeeded();
    await expect(lastRule).toBeInViewport();
    const footer = page.getByRole('contentinfo');
    await footer.scrollIntoViewIfNeeded();
    await expect(footer).toBeInViewport();
    const hasPageOverflow = await page.evaluate(() => {
        const { scrollWidth, clientWidth } = document.documentElement;
        return scrollWidth > clientWidth;
    });
    expect(hasPageOverflow).toBe(false);
    const outOfBoundsMedia = await article.evaluate(panel => {
        const panelBounds = panel.getBoundingClientRect();
        const { paddingLeft, paddingRight } = getComputedStyle(panel);
        const left = panelBounds.left + parseFloat(paddingLeft);
        const right = panelBounds.right - parseFloat(paddingRight);

        return Array.from(panel.querySelectorAll('img, audio, video, iframe'))
            .filter(element => {
                const bounds = element.getBoundingClientRect();
                return (
                    bounds.width === 0 ||
                    bounds.left < left - 1 ||
                    bounds.right > right + 1
                );
            })
            .map(element => element.outerHTML);
    });
    expect(outOfBoundsMedia).toEqual([]);
    const [firstColumn, secondColumn, mediaText, mediaImage] =
        await Promise.all([
            article.getByText('Pierwsza kolumna').boundingBox(),
            article.getByText('Druga kolumna').boundingBox(),
            article.getByText('Tekst obok obrazu').boundingBox(),
            article
                .getByRole('img', { name: 'Logo Megaligi obok tekstu' })
                .boundingBox()
        ]);
    expect(firstColumn && secondColumn && mediaText && mediaImage).toBeTruthy();
    if (testInfo.project.name.endsWith('mobile')) {
        expect(secondColumn!.y).toBeGreaterThan(firstColumn!.y);
        expect(mediaImage!.y).toBeGreaterThan(mediaText!.y);
    } else {
        expect(secondColumn!.x).toBeGreaterThan(firstColumn!.x);
        expect(mediaImage!.x).toBeGreaterThan(mediaText!.x);
    }
    expect(browserErrors.page).toEqual([]);
});

test('Should refresh saved rules only after rules cache expiration and preserve Trybuna cache', async ({
    database,
    page,
    request,
    rules
}) => {
    try {
        await seedTrybunaFixture({ database, scenario: 'closed' });
        await rules.insertOne({
            content: {
                blocks: [
                    { type: 'paragraph', data: { text: 'Regulamin 2026' } }
                ]
            }
        });
        await expireCache({ request, tag: CACHE_TAGS.publicData });

        await page.goto('/trybuna');
        await expect(
            page.getByText('Copper Lions', { exact: true }).first()
        ).toBeVisible();
        await page.goto('/zasady');
        await expect(page.getByRole('article')).toContainText('Regulamin 2026');

        await rules.updateOne(
            {},
            {
                $set: {
                    content: {
                        blocks: [
                            {
                                type: 'paragraph',
                                data: { text: 'Regulamin 2027' }
                            }
                        ]
                    }
                }
            }
        );
        await replaceTrybunaChampion(database);
        await page.reload();
        await expect(page.getByRole('article')).toContainText('Regulamin 2026');
        await expect(page.getByRole('article')).not.toContainText(
            'Regulamin 2027'
        );

        await expireCache({ request, tag: CACHE_TAGS.rulesCms });
        await page.reload();
        await expect(page.getByRole('article')).toContainText('Regulamin 2027');
        const trybunaResponse = await request.get('/trybuna');
        expect(trybunaResponse.status()).toBe(200);
        const trybunaHtml = await trybunaResponse.text();
        const championStart = trybunaHtml.indexOf('Mistrz megaligi');
        const resultsStart = trybunaHtml.indexOf('Wyniki 5 kolejki');
        expect(championStart).toBeGreaterThan(-1);
        expect(resultsStart).toBeGreaterThan(championStart);
        const championHtml = trybunaHtml.slice(championStart, resultsStart);
        expect(championHtml).toContain('Copper Lions');
        expect(championHtml).not.toContain('Dune Riders');
    } finally {
        await seedTrybunaFixture({ database, scenario: 'closed' });
        await expireCache({ request, tag: CACHE_TAGS.publicData });
    }
});

test('Should show newly created rules after expiring a cached missing document', async ({
    page,
    request,
    rules
}) => {
    await expireCache({ request, tag: CACHE_TAGS.rulesCms });
    await page.goto('/zasady');
    await expect(page.getByRole('article')).toHaveCount(0);

    await rules.insertOne({
        content: {
            blocks: [
                {
                    type: 'paragraph',
                    data: { text: 'Nowe zasady są dostępne.' }
                }
            ]
        }
    });
    await page.reload();
    await expect(page.getByRole('article')).toHaveCount(0);
    await expireCache({ request, tag: CACHE_TAGS.rulesCms });
    await page.reload();
    await expect(page.getByRole('article')).toContainText(
        'Nowe zasady są dostępne.'
    );
});
