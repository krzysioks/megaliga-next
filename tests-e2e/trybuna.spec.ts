import type {
    ExpireTrybunaCacheParamsType,
    ExpectMegaligaChampionParamsType,
    SetUpTrybunaParamsType
} from '@/tests-e2e/trybuna.types';
import type { Page } from '@playwright/test';
import type { Db } from 'mongodb';

import { readFile } from 'node:fs/promises';

import { expect, test as base } from '@playwright/test';
import { MongoClient } from 'mongodb';

import { CACHE_TAGS } from '@/services/cache/cache.constants';
import { E2E_CACHE_ROUTE, E2E_HOME_TEAM } from '@/test-config/e2e.constants';
import {
    advanceTrybunaSeason,
    closeTrybunaDraft,
    correctTrybunaScore,
    openTrybunaDraft,
    replaceTrybunaChampion,
    seedTrybunaFixture
} from '@/test-config/trybuna-fixture';

const draftHeading = 'Kolejność w drafcie';
const regularSeasonTitle = 'Wyniki 5 kolejki';
const playoffTitle = 'Wyniki 4 kolejki playoff';

const test = base.extend<object, { database: Db }>({
    database: [
        async ({}, provide) => {
            const mongoUri = process.env.MEGALIGA_E2E_MONGODB_URI;
            if (!mongoUri) {
                throw new Error('Missing isolated MongoDB URI for Playwright.');
            }

            const client = new MongoClient(mongoUri);
            try {
                await provide(client.db());
            } finally {
                await client.close();
            }
        },
        { scope: 'worker' }
    ]
});

async function expireTrybunaCache(params: ExpireTrybunaCacheParamsType) {
    const response = await params.request.post(E2E_CACHE_ROUTE, {
        headers: {
            authorization: `Bearer ${process.env.MEGALIGA_E2E_CACHE_TOKEN}`
        },
        data: params.tag
    });
    expect(response.status()).toBe(204);
}

async function setUpTrybuna(params: SetUpTrybunaParamsType) {
    await seedTrybunaFixture(params);
    await expireTrybunaCache({
        request: params.request,
        tag: CACHE_TAGS.publicData
    });
}

function getChampionsAndHistory(page: Page) {
    return {
        megaliga: page.locator('section').filter({
            has: page.getByRole('heading', { name: 'Mistrz megaligi' })
        }),
        grandPrix: page.locator('section').filter({
            has: page.getByRole('heading', { name: 'Mistrz Grand Prix' })
        }),
        megaligaHistory: page.locator('section').filter({
            has: page.getByRole('heading', { name: 'Megaliga Hall of Fame' })
        }),
        grandPrixHistory: page.locator('section').filter({
            has: page.getByRole('heading', { name: 'Grand Prix Hall of Fame' })
        })
    };
}

async function expectMegaligaChampion(params: ExpectMegaligaChampionParamsType) {
    const { megaliga } = getChampionsAndHistory(params.page);
    await expect(
        megaliga.getByText(params.teamName, { exact: true })
    ).toBeVisible();
}

async function expectChampionsAndHistory(page: Page) {
    const { grandPrix, megaligaHistory, grandPrixHistory } =
        getChampionsAndHistory(page);
    await expectMegaligaChampion({ page, teamName: 'Copper Lions' });
    await expect(
        grandPrix.getByText('Baltic Coach', { exact: true })
    ).toBeVisible();
    await expect(megaligaHistory.locator('li')).toHaveText([
        /2025.*Archived Speedway 2025/,
        /2024.*Archived Speedway 2024/,
        /2023.*Archived Speedway 2023/,
        /2022.*Archived Speedway 2022/,
        /2021.*Archived Speedway 2021/,
        /2020.*Archived Speedway 2020/,
        /2019.*Archived Speedway 2019/,
        /2018.*Archived Speedway 2018/
    ]);
    await expect(grandPrixHistory.locator('li')).toHaveText([
        /2025.*Archived Coach 2025/,
        /2024.*Archived Coach 2024/
    ]);
}

test.afterAll(async ({ database, request }) => {
    await setUpTrybuna({ database, request, scenario: 'closed' });
});

test('Should show champions, one round table and both histories when the draft is closed', async ({
    database,
    hasTouch,
    page,
    request
}) => {
    await setUpTrybuna({ database, request, scenario: 'closed' });
    await page.goto('/trybuna');

    await expectChampionsAndHistory(page);
    await expect(page.getByRole('heading', { name: draftHeading })).toHaveCount(
        0
    );
    await expect(page.getByRole('table')).toHaveCount(1);
    await expect(
        page.getByRole('heading', { name: regularSeasonTitle })
    ).toHaveCount(1);

    const results = page.getByRole('table', {
        name: regularSeasonTitle,
        exact: true
    });
    await expect(results.getByRole('row')).toHaveCount(7);
    await expect(results.getByRole('columnheader')).toHaveText([
        'Gospodarze',
        'Wynik',
        'Goście'
    ]);
    const firstMatch = results.getByRole('row').filter({ hasText: E2E_HOME_TEAM });
    await expect(firstMatch.getByRole('cell')).toHaveText([
        E2E_HOME_TEAM,
        '0 : 0',
        'Baltic Rockets'
    ]);

    const firstTeam = firstMatch.getByText(E2E_HOME_TEAM, { exact: true });
    if (hasTouch) {
        const wraps = await firstTeam.evaluate(element => {
            return (
                element.getBoundingClientRect().height >
                Number.parseFloat(getComputedStyle(element).lineHeight)
            );
        });
        expect(wraps).toBe(true);
    }

    const { megaliga, grandPrix, megaligaHistory, grandPrixHistory } =
        getChampionsAndHistory(page);
    for (const image of [
        megaliga.locator('img'),
        grandPrix.locator('img'),
        megaligaHistory.locator('img').last(),
        grandPrixHistory.locator('img').last()
    ]) {
        await image.scrollIntoViewIfNeeded();
        await expect
            .poll(() =>
                image.evaluate(element => {
                    return (
                        element instanceof HTMLImageElement &&
                        element.naturalWidth > 0
                    );
                })
            )
            .toBe(true);
    }

    const pageFits = await page.evaluate(() => {
        return (
            document.documentElement.scrollWidth <=
            document.documentElement.clientWidth
        );
    });
    expect(pageFits).toBe(true);
});

test('Should show both Megaliga draft orders when the Megaliga draft is open', async ({
    database,
    hasTouch,
    page,
    request
}) => {
    await setUpTrybuna({ database, request, scenario: 'megaliga' });
    await page.goto('/trybuna');

    await expectChampionsAndHistory(page);
    await expect(
        page.getByRole('main').getByRole('heading', { level: 2 })
    ).toHaveText([
        'Mistrz megaligi',
        'Mistrz Grand Prix',
        'Wyniki 5 kolejki · Grupa dolce',
        'Wyniki 5 kolejki · Grupa gabbana',
        draftHeading,
        'Megaliga Hall of Fame',
        'Grand Prix Hall of Fame'
    ]);
    const dolceResults = page.getByRole('table', {
        name: 'Wyniki 5 kolejki · Grupa dolce',
        exact: true
    });
    const gabbanaResults = page.getByRole('table', {
        name: 'Wyniki 5 kolejki · Grupa gabbana',
        exact: true
    });
    await expect(dolceResults.getByRole('row')).toHaveCount(4);
    await expect(gabbanaResults.getByRole('row')).toHaveCount(4);
    await expect(
        dolceResults.getByRole('cell', { name: '0 : 0', exact: true })
    ).toBeVisible();

    const dolce = page.getByRole('table', { name: 'Grupa dolce', exact: true });
    const gabbana = page.getByRole('table', {
        name: 'Grupa gabbana',
        exact: true
    });
    await expect(dolce).toBeVisible();
    await expect(gabbana).toBeVisible();
    await expect(dolce.getByRole('columnheader')).toHaveText([
        'kolejność',
        'drużyna'
    ]);
    await expect(dolce.getByRole('row').nth(1).getByRole('cell')).toHaveText([
        '1',
        'Copper Lions'
    ]);
    await expect(gabbana.getByRole('row').nth(1).getByRole('cell')).toHaveText([
        '1',
        'Harbor Bees'
    ]);
    await expect(
        page.getByRole('table', { name: 'Runda playoff', exact: true })
    ).toHaveCount(0);

    const [dolceBounds, gabbanaBounds] = await Promise.all([
        dolce.boundingBox(),
        gabbana.boundingBox()
    ]);
    expect(dolceBounds).not.toBeNull();
    expect(gabbanaBounds).not.toBeNull();
    if (hasTouch) {
        expect(gabbanaBounds!.x).toBeCloseTo(dolceBounds!.x, 0);
        expect(gabbanaBounds!.y).toBeGreaterThan(
            dolceBounds!.y + dolceBounds!.height
        );
    } else {
        expect(gabbanaBounds!.y).toBeCloseTo(dolceBounds!.y, 0);
        expect(gabbanaBounds!.x).toBeGreaterThan(
            dolceBounds!.x + dolceBounds!.width
        );
    }
});

test('Should show the playoff results and one draft table while the playoff draft is open', async ({
    database,
    page,
    request
}) => {
    await setUpTrybuna({ database, request, scenario: 'playoff' });
    await page.goto('/trybuna');

    await expectChampionsAndHistory(page);
    await expect(
        page.getByRole('main').getByRole('heading', { level: 2 })
    ).toHaveText([
        'Mistrz megaligi',
        'Mistrz Grand Prix',
        playoffTitle,
        draftHeading,
        'Megaliga Hall of Fame',
        'Grand Prix Hall of Fame'
    ]);
    const results = page.getByRole('table', {
        name: playoffTitle,
        exact: true
    });
    await expect(results.getByRole('row')).toHaveCount(3);
    await expect(
        results.getByRole('cell', { name: '61 : 54', exact: true })
    ).toBeVisible();
    const order = page.getByRole('table', {
        name: 'Runda playoff',
        exact: true
    });
    await expect(order.getByRole('row').nth(1).getByRole('cell')).toHaveText([
        '1',
        'Dune Riders'
    ]);
    await expect(page.getByRole('table')).toHaveCount(2);

    const draftBody = order.locator('tbody');
    await draftBody.focus();
    await expect(draftBody).toBeFocused();
    await draftBody.press('PageDown');
    await expect
        .poll(() => draftBody.evaluate(element => element.scrollTop))
        .toBeGreaterThan(0);

    await closeTrybunaDraft(database);
    await page.reload();
    await expect(order).toBeVisible();
    await expireTrybunaCache({ request, tag: CACHE_TAGS.draftOps });
    await page.reload();
    await expect(page.getByRole('heading', { name: draftHeading })).toHaveCount(
        0
    );
    await expect(results).toBeVisible();
    await expectChampionsAndHistory(page);
});

test('Should show the Megaliga draft after opening its window and invalidating visibility', async ({
    database,
    page,
    request
}) => {
    await setUpTrybuna({ database, request, scenario: 'closed' });
    await page.goto('/trybuna');
    const heading = page.getByRole('heading', { name: draftHeading });
    await expect(heading).toHaveCount(0);

    await openTrybunaDraft(database);
    await page.reload();
    await expect(heading).toHaveCount(0);

    await expireTrybunaCache({ request, tag: CACHE_TAGS.draftOps });
    await page.reload();
    await expect(heading).toBeVisible();
    await expect(
        page.getByRole('table', { name: 'Grupa dolce', exact: true })
    ).toBeVisible();
    await expect(
        page.getByRole('table', { name: 'Grupa gabbana', exact: true })
    ).toBeVisible();
    await expectChampionsAndHistory(page);
});

test('Should keep the Trybuna page available when there is no data', async ({
    database,
    page,
    request
}) => {
    const browserErrors: string[] = [];
    page.on('pageerror', error => browserErrors.push(error.message));
    page.on('console', message => {
        if (message.type() === 'error') {
            browserErrors.push(message.text());
        }
    });
    await setUpTrybuna({ database, request, scenario: 'closed' });
    await page.goto('/trybuna');
    await expectChampionsAndHistory(page);

    await setUpTrybuna({ database, request, scenario: 'empty' });
    const serverLogPath = process.env.MEGALIGA_E2E_SERVER_LOG;
    if (!serverLogPath) {
        throw new Error('Missing E2E server log path.');
    }
    const logOffset = (await readFile(serverLogPath, 'utf8')).length;
    await database.command({ ping: 1 });
    for (const collection of await database.listCollections().toArray()) {
        expect(
            await database.collection(collection.name).countDocuments()
        ).toBe(0);
    }
    const response = await page.reload();

    expect(response?.status()).toBe(200);
    const main = page.getByRole('main');
    await expect(main.getByRole('heading')).toHaveText(['Trybuna']);
    await expect(main.getByRole('table')).toHaveCount(0);
    await expect(main.locator('[data-slot="skeleton"]')).toHaveCount(0);
    await expect(page.getByRole('contentinfo')).toBeVisible();
    // Chromium never reports stale-while-revalidate background revalidations as finished, so networkidle can hang.
    await page.waitForLoadState('load');
    expect(browserErrors).toEqual([]);
    const serverLog = (await readFile(serverLogPath, 'utf8')).slice(logOffset);
    const serverErrors = serverLog.split('\n').filter(line => {
        return line.includes('Error');
    });
    expect(serverErrors.sort()).toEqual([
        'Error fetching champion: Error: Champion not found',
        'Error fetching grand prix champion: Error: Champion not found'
    ]);

    await setUpTrybuna({ database, request, scenario: 'closed' });
    await page.reload();
    await expectChampionsAndHistory(page);
});

test('Should refresh a corrected score while keeping unrelated champion data cached', async ({
    database,
    page,
    request
}) => {
    await setUpTrybuna({ database, request, scenario: 'closed' });
    await page.goto('/trybuna');

    const score = page
        .getByRole('table', { name: regularSeasonTitle, exact: true })
        .getByRole('row')
        .filter({ hasText: E2E_HOME_TEAM })
        .getByRole('cell')
        .nth(1);
    await expect(score).toHaveText('0 : 0');
    await expectMegaligaChampion({ page, teamName: 'Copper Lions' });

    await correctTrybunaScore(database);
    await replaceTrybunaChampion(database);
    const unauthorized = await request.post(E2E_CACHE_ROUTE, {
        data: CACHE_TAGS.publicData
    });
    expect(unauthorized.status()).toBe(404);
    await page.reload();
    await expect(score).toHaveText('0 : 0');
    await expectMegaligaChampion({ page, teamName: 'Copper Lions' });

    await expireTrybunaCache({
        request,
        tag: CACHE_TAGS.regularSeasonSchedule
    });
    await page.reload();
    await expect(score).toHaveText('72 : 0');
    await expectMegaligaChampion({ page, teamName: 'Copper Lions' });

    await expireTrybunaCache({ request, tag: CACHE_TAGS.champions });
    await page.reload();
    await expectMegaligaChampion({ page, teamName: 'Dune Riders' });
});

test('Should remove the previous season’s results and show the new winner after rollover', async ({
    database,
    page,
    request
}) => {
    await setUpTrybuna({ database, request, scenario: 'closed' });
    await page.goto('/trybuna');

    const { megaligaHistory } = getChampionsAndHistory(page);
    const oldResults = page.getByRole('table', {
        name: regularSeasonTitle,
        exact: true
    });
    await expect(oldResults).toBeVisible();
    await expectMegaligaChampion({ page, teamName: 'Copper Lions' });

    await advanceTrybunaSeason(database);
    await replaceTrybunaChampion(database);
    await page.reload();
    await expect(oldResults).toBeVisible();
    await expectMegaligaChampion({ page, teamName: 'Copper Lions' });

    await expireTrybunaCache({ request, tag: CACHE_TAGS.publicData });
    await page.reload();
    await expect(page.getByRole('table')).toHaveCount(0);
    await expectMegaligaChampion({ page, teamName: 'Dune Riders' });
    await expect(
        megaligaHistory.getByText('Archived Speedway 2025')
    ).toBeVisible();
});
