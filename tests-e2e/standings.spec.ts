import type { Locator, Page } from '@playwright/test';

import { expect } from '@playwright/test';

import { CACHE_TAGS } from '@/services/cache/cache.constants';
import { E2E_HOME_TEAM } from '@/test-config/e2e.constants';
import {
    clearTabelaFixture,
    correctTabelaFinal,
    correctTabelaStandings,
    publishTabelaPlayoffRounds,
    seedTabelaFixture
} from '@/test-config/tabela-fixture';
import {
    replaceTribuneChampion,
    seedTribuneFixture
} from '@/test-config/tribune-fixture';
import { expireCache, test } from '@/tests-e2e/e2e-test';

const standingsRoute = '/tabela/megaliga';
const playoffsRoute = '/tabela/playoffs';
const tribuneRoute = '/trybuna';
const standingsTitle = 'Tabela – Megaliga';
const playoffsTitle = 'tabela - playoff';
const championTitle = 'Mistrz megaligi';
const tableColumnNames = [
    'Miejsce',
    'Drużyna',
    'Mecze rozegrane',
    'Zwycięstwa',
    'Remisy',
    'Porażki',
    'Suma punktów meczowych',
    'Bilans punktów meczowych',
    'Punkty ligowe'
];
const semifinalsAndFinalFirstRounds = [1, 3];
const allPlayoffRounds = [1, 2, 3, 4];
const standingsTotalColumn = 6;

test.beforeEach(async ({ database, request }) => {
    await seedTribuneFixture({ database, scenario: 'closed' });
    await seedTabelaFixture(database);
    await expireCache({ request, tag: CACHE_TAGS.publicData });
});

test.afterAll(async ({ database, request }) => {
    await clearTabelaFixture(database);
    await seedTribuneFixture({ database, scenario: 'closed' });
    await expireCache({ request, tag: CACHE_TAGS.publicData });
});

function championCard(page: Page) {
    return page.locator('main section').filter({
        has: page.getByRole('heading', { name: championTitle, exact: true })
    });
}

function getTableDimensions(table: Locator) {
    return table.evaluate(element => {
        const table = element as HTMLTableElement;
        return {
            columns: Array.from(table.tBodies[0].rows[0].cells, cell =>
                Math.round(cell.getBoundingClientRect().width)
            ),
            rowHeights: Array.from(table.rows, row =>
                Math.round(row.getBoundingClientRect().height)
            )
        };
    });
}

async function expectPageFits(page: Page) {
    const fits = await page.evaluate(() => {
        const root = document.documentElement;
        return root.scrollWidth === root.clientWidth;
    });
    expect(fits).toBe(true);
}

function getTextLineCount(cell: Locator) {
    return cell.evaluate(element => {
        const range = document.createRange();
        range.selectNodeContents(element);
        return range.getClientRects().length;
    });
}

test('Should keep both Tabela headings visible when no standings or playoff matchups are available', async ({
    browserErrors,
    database,
    page,
    readServerLog,
    request
}) => {
    await clearTabelaFixture(database);
    await seedTribuneFixture({ database, scenario: 'empty' });
    await expireCache({ request, tag: CACHE_TAGS.publicData });

    for (const [route, heading] of [
        [standingsRoute, standingsTitle],
        [playoffsRoute, playoffsTitle]
    ]) {
        const response = await page.goto(route);
        expect(response?.status()).toBe(200);
        const main = page.getByRole('main');
        await expect(main.getByRole('heading')).toHaveText([heading]);
        await expect(main.getByRole('table')).toHaveCount(0);
        await expect(main.locator('[data-slot="skeleton"]')).toHaveCount(0);
        await expect(page.getByRole('contentinfo')).toBeVisible();
    }

    expect(browserErrors).toEqual({ page: [], console: [] });
    const serverLog = await readServerLog();
    expect(serverLog).not.toContain('Error fetching Megaliga standings:');
    expect(serverLog).not.toContain('Error fetching playoff standings stage');
});

test('Should show saved Megaliga standings in place order with accessible column names', async ({
    page,
    hasTouch
}) => {
    await page.goto(standingsRoute);

    await expect(page.getByRole('heading', { level: 1 })).toHaveText(
        standingsTitle
    );
    const table = page.getByRole('table');
    await expect(table.getByRole('columnheader')).toHaveText([
        'm',
        'drużyna',
        'm',
        'z',
        'r',
        'p',
        'suma',
        '+/-',
        'pkt'
    ]);
    for (const [index, name] of tableColumnNames.entries()) {
        await expect(
            table.getByRole('columnheader').nth(index)
        ).toHaveAccessibleName(name);
    }

    const rows = table.getByRole('row');
    await expect(rows).toHaveCount(13);
    await expect(rows.nth(1).getByRole('cell')).toHaveText([
        '1',
        E2E_HOME_TEAM,
        '3',
        '1',
        '1',
        '1',
        '159',
        '-4',
        '3'
    ]);
    await expect(rows.nth(2).getByRole('cell')).toHaveText([
        '2',
        'Baltic Rockets',
        '0',
        '0',
        '0',
        '0',
        '0',
        '0',
        '0'
    ]);
    if (hasTouch) {
        const team = table.getByRole('cell', {
            name: E2E_HOME_TEAM,
            exact: true
        });
        expect(await getTextLineCount(team)).toBeGreaterThan(1);
    }
    await expectPageFits(page);
});

test('Should reserve the same standings columns and standard row heights while loading', async ({
    page
}) => {
    // Keep the real server fallback visible by blocking the scripts that reveal the streamed table.
    const documentRoute = `**${standingsRoute}`;
    await page.route(documentRoute, async route => {
        const response = await route.fetch();
        await route.fulfill({
            response,
            headers: {
                ...response.headers(),
                'content-security-policy': "script-src 'none'"
            }
        });
    });
    await page.goto(standingsRoute);
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    const fallback = page
        .getByRole('main')
        .locator('table')
        .filter({
            has: page.locator('[data-slot="skeleton"]')
        });
    await expect(fallback).toBeVisible();
    const loading = await getTableDimensions(fallback);
    expect(loading.rowHeights).toHaveLength(13);

    await page.unroute(documentRoute);
    await page.reload();
    const table = page.getByRole('table');
    await expect(table.getByRole('cell', { name: '159' })).toBeVisible();
    const loaded = await getTableDimensions(table);
    expect(loaded.columns).toEqual(loading.columns);
    // A long team name may expand its own row after the skeleton disappears.
    expect(loaded.rowHeights.slice(2)).toEqual(loading.rowHeights.slice(2));
    expect(loaded.rowHeights[1]).toBeGreaterThanOrEqual(loading.rowHeights[1]);
    await expect(page.locator('main [data-slot="skeleton"]')).toHaveCount(0);
});

test('Should show scheduled playoff teams, reveal each published game, and name the champion by seed', async ({
    database,
    hasTouch,
    page,
    request
}) => {
    await page.goto(playoffsRoute);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(
        playoffsTitle
    );
    const first = page.getByRole('table', { name: 'Półfinał 1', exact: true });
    const second = page.getByRole('table', { name: 'Półfinał 2', exact: true });
    const final = page.getByRole('table', { name: 'Finał', exact: true });
    const third = page.getByRole('table', {
        name: 'Mecz o 3. miejsce',
        exact: true
    });
    const champion = championCard(page);
    await expect(page.getByRole('table')).toHaveCount(4);
    await expect(first.getByRole('columnheader')).toHaveText([
        'Rozstawienie',
        'Drużyna',
        'Mecz 1',
        'Mecz 2',
        'Suma'
    ]);
    await expect(first.getByRole('rowheader')).toHaveText([
        E2E_HOME_TEAM,
        'Dune Riders'
    ]);
    const longName = first.getByRole('rowheader', { name: E2E_HOME_TEAM });
    expect(await getTextLineCount(longName)).toBeGreaterThan(1);
    await expect(first.getByRole('cell')).toHaveText([
        '1',
        '',
        '',
        '',
        '4',
        '',
        '',
        ''
    ]);
    await expect(final.getByRole('cell')).toHaveText([
        '1',
        '',
        '',
        '',
        '2',
        '',
        '',
        ''
    ]);
    await expect(champion).toHaveCount(0);
    const scheduled = await getTableDimensions(final);

    await publishTabelaPlayoffRounds({
        database,
        rounds: semifinalsAndFinalFirstRounds
    });
    await expireCache({ request, tag: CACHE_TAGS.season });
    await page.reload();
    await expect(first.getByRole('cell')).toHaveText([
        '1',
        '89',
        '',
        '',
        '4',
        '42',
        '',
        ''
    ]);
    await expect(final.getByRole('cell')).toHaveText([
        '1',
        '50',
        '',
        '',
        '2',
        '60',
        '',
        ''
    ]);
    await expect(champion).toHaveCount(0);

    await publishTabelaPlayoffRounds({ database, rounds: allPlayoffRounds });
    await expireCache({ request, tag: CACHE_TAGS.season });
    await page.reload();
    await expect(first.getByRole('cell')).toHaveText([
        '1',
        '89',
        '64',
        '153',
        '4',
        '42',
        '59',
        '101'
    ]);
    await expect(second.getByRole('cell')).toHaveText([
        '2',
        '80',
        '59',
        '139',
        '3',
        '38',
        '91',
        '129'
    ]);
    await expect(final.getByRole('cell')).toHaveText([
        '1',
        '50',
        '64',
        '114',
        '2',
        '60',
        '54',
        '114'
    ]);
    await expect(third.getByRole('cell')).toHaveText([
        '4',
        '73',
        '64',
        '137',
        '3',
        '69',
        '104',
        '173'
    ]);
    const winner = final.getByRole('rowheader', {
        name: `${E2E_HOME_TEAM} Zwycięzca`
    });
    await expect(winner).toHaveCSS('font-weight', '700');
    await expect(champion.getByText(E2E_HOME_TEAM)).toBeVisible();
    const logo = champion.locator('img');
    await expect
        .poll(() =>
            logo.evaluate(image => {
                return (image as HTMLImageElement).naturalWidth;
            })
        )
        .toBeGreaterThan(0);
    expect((await getTableDimensions(final)).columns).toEqual(
        scheduled.columns
    );
    for (const table of [first, second, final, third]) {
        const fits = await table.evaluate(element => {
            const wrapper = element.parentElement!;
            return wrapper.scrollWidth <= wrapper.clientWidth;
        });
        expect(fits).toBe(true);
    }

    const [left, right, middle, bottom, badge] = await Promise.all([
        first.boundingBox(),
        second.boundingBox(),
        final.boundingBox(),
        third.boundingBox(),
        champion.boundingBox()
    ]);
    expect(badge!.y + badge!.height).toBeLessThan(middle!.y);
    expect(bottom!.y).toBeGreaterThan(middle!.y + middle!.height);
    if (hasTouch) {
        expect(right!.y).toBeGreaterThan(left!.y + left!.height);
        expect(middle!.y).toBeGreaterThan(right!.y + right!.height);
    } else {
        expect(middle!.x).toBeGreaterThan(left!.x + left!.width);
        expect(right!.x).toBeGreaterThan(middle!.x + middle!.width);
        expect(middle!.y).toBeCloseTo(left!.y, 0);
        expect(middle!.y).toBeCloseTo(right!.y, 0);
        expect(bottom!.x).toBeCloseTo(middle!.x, 0);
    }
    await expectPageFits(page);
});

test('Should refresh standings and playoff results independently when their tags expire', async ({
    context,
    database,
    page,
    request
}) => {
    await publishTabelaPlayoffRounds({ database, rounds: allPlayoffRounds });
    await expireCache({ request, tag: CACHE_TAGS.season });
    const [playoffs, tribune] = await Promise.all([
        context.newPage(),
        context.newPage()
    ]);
    const standingsTotal = page
        .getByRole('table')
        .getByRole('row')
        .filter({ hasText: E2E_HOME_TEAM })
        .getByRole('cell')
        .nth(standingsTotalColumn);
    const finalScores = playoffs
        .getByRole('table', { name: 'Finał', exact: true })
        .getByRole('cell');
    const playoffChampion = championCard(playoffs);
    const tribuneChampion = championCard(tribune);
    const originalFinal = ['1', '50', '64', '114', '2', '60', '54', '114'];
    const correctedFinal = ['1', '50', '64', '114', '2', '60', '74', '134'];
    const reloadViews = async () => {
        await Promise.all([page.reload(), playoffs.reload(), tribune.reload()]);
    };

    await Promise.all([
        page.goto(standingsRoute),
        playoffs.goto(playoffsRoute),
        tribune.goto(tribuneRoute)
    ]);
    await expect(standingsTotal).toHaveText('159');
    await expect(finalScores).toHaveText(originalFinal);
    await expect(playoffChampion.getByText(E2E_HOME_TEAM)).toBeVisible();
    await expect(tribuneChampion.getByText('Copper Lions')).toBeVisible();

    await Promise.all([
        correctTabelaStandings(database),
        correctTabelaFinal({ database, score: 74 }),
        replaceTribuneChampion(database)
    ]);
    await reloadViews();
    await expect(standingsTotal).toHaveText('159');
    await expect(finalScores).toHaveText(originalFinal);
    await expect(playoffChampion.getByText(E2E_HOME_TEAM)).toBeVisible();
    await expect(tribuneChampion.getByText('Copper Lions')).toBeVisible();

    await expireCache({ request, tag: CACHE_TAGS.playoffSchedule });
    await reloadViews();
    await expect(standingsTotal).toHaveText('159');
    await expect(finalScores).toHaveText(correctedFinal);
    await expect(playoffChampion.getByText('Baltic Rockets')).toBeVisible();
    await expect(tribuneChampion.getByText('Copper Lions')).toBeVisible();

    await correctTabelaFinal({ database, score: 44 });
    await expireCache({ request, tag: CACHE_TAGS.standings });
    await reloadViews();
    await expect(standingsTotal).toHaveText('167');
    await expect(finalScores).toHaveText(correctedFinal);
    await expect(playoffChampion.getByText('Baltic Rockets')).toBeVisible();
    await expect(tribuneChampion.getByText('Copper Lions')).toBeVisible();

    await expireCache({ request, tag: CACHE_TAGS.champions });
    await tribune.reload();
    await expect(tribuneChampion.getByText('Dune Riders')).toBeVisible();
});
