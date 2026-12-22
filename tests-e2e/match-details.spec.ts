import type { Locator, Page } from '@playwright/test';

import { expect } from '@playwright/test';

import { CACHE_TAGS } from '@/services/cache/cache.constants';
import {
    E2E_BREADCRUMB_NAME,
    E2E_MAIN_SKELETON_SELECTOR,
    E2E_SKELETON_SELECTOR
} from '@/test-config/e2e.constants';
import {
    clearMatchDetailsFixture,
    MATCH_DETAIL_COMMENT,
    MATCH_DETAIL_LONG_RIDER,
    MATCH_DETAIL_RIDER_NAMES,
    MATCH_DETAIL_ROUNDS,
    MATCH_DETAIL_SEASON_COLLECTION,
    seedMatchDetailsFixture
} from '@/test-config/match-details-fixture';
import { seedTribuneFixture } from '@/test-config/tribune-fixture';
import { expectPageFits, expireCache, test } from '@/tests-e2e/e2e-test';

const heatHeadings = ['1', '2', '3', '4', '5', '6', '7'];
const desktopBreakpoint = 1024;
const missingScheduleId = '7e5800000000000000000003';
const [regular, playoff] = MATCH_DETAIL_ROUNDS;

function getBreadcrumbs(page: Page) {
    return page.getByRole('navigation', { name: E2E_BREADCRUMB_NAME });
}

function getHomeTotal(page: Page) {
    return page
        .getByRole('main')
        .locator('section')
        .first()
        .locator('header span');
}

async function expectEmptyMatchDetails(page: Page) {
    const main = page.getByRole('main');
    await expect(getBreadcrumbs(page).getByRole('link')).toBeVisible();
    await expect(
        getBreadcrumbs(page).locator('[aria-current="page"]')
    ).toHaveText('mecz');
    await expect(page.locator(E2E_MAIN_SKELETON_SELECTOR)).toHaveCount(0);
    await expect(main.getByRole('heading', { level: 2 })).toHaveCount(0);
    await expect(main.getByRole('table')).toHaveCount(0);
}

async function getPanelGeometry(panels: Locator) {
    return panels.evaluateAll(elements => {
        return elements.map(panel => {
            const { x, y, width, height } = panel.getBoundingClientRect();
            return {
                position: [x, y, width, height].map(Math.round),
                rowHeights: Array.from(
                    panel.querySelectorAll('tr'),
                    row => row.clientHeight
                ),
                cellWidths: Array.from(
                    panel.querySelectorAll('tbody tr:first-child td'),
                    cell => cell.clientWidth
                )
            };
        });
    });
}

test.beforeEach(async ({ database, request }) => {
    await seedTribuneFixture({ database, scenario: 'closed' });
    await seedMatchDetailsFixture(database);
    await expireCache({ request, tag: CACHE_TAGS.publicData });
});

test.afterEach(async ({ database, request }) => {
    await clearMatchDetailsFixture(database);
    await expireCache({ request, tag: CACHE_TAGS.publicData });
});

for (const [round, otherStage] of [
    [regular, playoff],
    [playoff, regular]
]) {
    test.describe(round.label, () => {
        const { home, away, id, homeScore, awayScore } = round.normal;
        const matchSlug = 'copper-lions-vs-dune-riders';
        const matchPath = `${round.path}/mecz/${matchSlug}`;
        const matchup = `${home.teamName} : ${away.teamName}`;
        const expectRoundReturn = async (page: Page) => {
            await expect(page.getByRole('heading', { level: 1 })).toHaveText(
                round.label
            );
            const link = getBreadcrumbs(page).getByRole('link', {
                name: round.label
            });
            await expect(link).toHaveAttribute('href', round.path);
            return link;
        };

        test('Should open the published match from its round and show both teams’ saved score details', async ({
            page,
            browserErrors
        }) => {
            await page.goto(round.path);
            await page
                .getByRole('table', { name: round.label })
                .getByRole('link', {
                    name: new RegExp(`^${home.teamName}.*${away.teamName}`)
                })
                .click();
            await expect(page).toHaveURL(matchPath);

            const details = page.getByRole('main');
            const returnLink = await expectRoundReturn(page);
            await expect(details.getByRole('heading', { level: 2 })).toHaveText(
                matchup
            );
            const breadcrumbs = getBreadcrumbs(page);
            await expect(
                breadcrumbs.locator('[aria-current="page"]')
            ).toHaveText(matchup);

            const width = page.viewportSize()?.width ?? 0;
            for (const [team, total, firstHeat, trainerSecondHeat] of [
                [home, homeScore, '0', '2'],
                [away, awayScore, '1', '4']
            ] as const) {
                const panel = details.locator('section').filter({
                    has: page.getByRole('heading', {
                        level: 3,
                        name: team.teamName
                    })
                });
                await expect(
                    panel
                        .locator('header')
                        .getByText(String(total), { exact: true })
                ).toBeVisible();
                await expect(
                    panel.getByText('Zagrywki:', { exact: true })
                ).toBeVisible();
                await expect(
                    panel.getByText(
                        /PN - Jan Wrona; KB - Adam Lis; P - Igor Kot; Taktyczna$/
                    )
                ).toBeVisible();

                const table = panel.getByRole('table', { name: team.teamName });
                const heatGroup = table.getByRole('columnheader', {
                    name: 'bieg'
                });
                await expect(heatGroup).toHaveAttribute('colspan', '7');
                await expect(heatGroup).toHaveAttribute('scope', 'colgroup');
                await expect(
                    table.getByRole('columnheader', { name: /^\d$/ })
                ).toHaveText(heatHeadings);
                await expect(
                    table.getByRole('columnheader', { name: 'Zawodnik' })
                ).toBeVisible();
                await expect(
                    table.getByRole('columnheader', {
                        name: 'Punkty za zagrywki'
                    })
                ).toBeVisible();
                const rows = table
                    .getByRole('row')
                    .filter({ has: page.getByRole('cell') });
                await expect(rows.locator('td:first-child')).toHaveText([
                    ...MATCH_DETAIL_RIDER_NAMES,
                    'Trener'
                ]);
                const rider = rows.first().getByRole('cell');
                const trainer = rows.last().getByRole('cell');
                await expect(rider).toHaveText([
                    MATCH_DETAIL_RIDER_NAMES[0],
                    firstHeat,
                    '3',
                    '',
                    '1',
                    '2',
                    '3',
                    '',
                    '2',
                    ...(width >= desktopBreakpoint
                        ? [MATCH_DETAIL_COMMENT]
                        : [])
                ]);
                await expect(trainer).toHaveText([
                    'Trener',
                    '0',
                    trainerSecondHeat,
                    '3',
                    '1',
                    '2',
                    '0',
                    '0',
                    '1',
                    ...(width >= desktopBreakpoint ? ['Taktyczna 1'] : [])
                ]);
            }
            await expect(page.locator(E2E_MAIN_SKELETON_SELECTOR)).toHaveCount(
                0
            );

            await returnLink.click();
            await expect(page).toHaveURL(round.path);
            await expect(
                page.getByRole('table', { name: round.label })
            ).toBeVisible();
            await page.goto(matchPath);
            await expect(details.getByRole('heading', { level: 2 })).toHaveText(
                matchup
            );
            await expect(details.getByRole('table')).toHaveCount(2);
            expect(browserErrors).toEqual({ page: [], console: [] });
        });

        test('Should fit long team and rider names in the mobile stack and desktop panels', async ({
            page,
            hasTouch,
            browserErrors
        }) => {
            const match = round.long;
            await page.goto(`${round.path}/mecz/${match.id.toHexString()}`);
            const main = page.getByRole('main');
            const panels = main.locator('section');
            const teamHeadings = panels.getByRole('heading', { level: 3 });
            await expect(teamHeadings).toHaveText([
                match.home.teamName,
                match.away.teamName
            ]);
            await expect(panels.locator('header span')).toHaveText([
                String(match.homeScore),
                String(match.awayScore)
            ]);
            const longRider = panels
                .first()
                .getByRole('cell', { name: MATCH_DETAIL_LONG_RIDER });
            await expect(longRider).toBeVisible();

            const viewportWidths = hasTouch
                ? [320, 402]
                : [desktopBreakpoint - 1, desktopBreakpoint, 1440];
            for (const width of viewportWidths) {
                await page.setViewportSize({ width, height: 900 });
                await page.evaluate(async () => {
                    await document.fonts.ready;
                });
                const desktop = width >= desktopBreakpoint;
                const [homePanel, awayPanel] = await panels.evaluateAll(
                    elements => {
                        return elements.map(panel => {
                            const { left, top, right, bottom } =
                                panel.getBoundingClientRect();
                            const title = panel.querySelector('h3');
                            const total = panel.querySelector('header span');
                            if (!title || !total) {
                                throw new Error(
                                    'Expected the team name and total in the panel'
                                );
                            }
                            return {
                                left,
                                top,
                                right,
                                bottom,
                                titleX: title.getBoundingClientRect().left,
                                totalX: total.getBoundingClientRect().left
                            };
                        });
                    }
                );
                expect(homePanel.titleX).toBeLessThan(homePanel.totalX);
                if (desktop) {
                    expect(homePanel.top).toBe(awayPanel.top);
                    expect(homePanel.right).toBeLessThan(awayPanel.left);
                    expect(awayPanel.totalX).toBeLessThan(awayPanel.titleX);
                } else {
                    expect(homePanel.left).toBe(awayPanel.left);
                    expect(homePanel.bottom).toBeLessThan(awayPanel.top);
                    expect(awayPanel.titleX).toBeLessThan(awayPanel.totalX);
                }

                await expect(
                    main.getByRole('columnheader', { name: 'komentarz' })
                ).toHaveCount(desktop ? 2 : 0);
                await expectPageFits(page);
            }
            expect(browserErrors).toEqual({ page: [], console: [] });
        });

        test('Should reserve the same matchup and team table layout while details load', async ({
            page
        }) => {
            // Block the scripts that reveal the streamed result so the real server fallback stays visible.
            const documentRoute = `**${matchPath}`;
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
            await page.goto(matchPath);
            const main = page.getByRole('main');
            await expectRoundReturn(page);
            await expect(
                getBreadcrumbs(page).locator('[aria-current="page"]')
            ).toHaveText('');
            const fallbackPanels = main.locator('section:visible').filter({
                has: page.locator(E2E_SKELETON_SELECTOR)
            });
            await expect(fallbackPanels).toHaveCount(2);
            await page.evaluate(async () => {
                await document.fonts.ready;
            });
            const loading = await getPanelGeometry(fallbackPanels);
            expect(loading.map(panel => panel.rowHeights.length)).toEqual([
                8, 8
            ]);

            await page.unroute(documentRoute);
            await page.reload();
            await expect(main.getByRole('heading', { level: 2 })).toHaveText(
                matchup
            );
            await expect(main.getByRole('table')).toHaveCount(2);
            await expect(page.locator(E2E_MAIN_SKELETON_SELECTOR)).toHaveCount(
                0
            );
            await page.evaluate(async () => {
                await document.fonts.ready;
            });
            const loaded = await getPanelGeometry(
                main.locator('section:visible')
            );
            expect(loaded).toEqual(loading);
        });

        test('Should keep the round link when a scheduled match has no detail record', async ({
            page,
            database,
            browserErrors
        }) => {
            await database
                .collection(round.detailCollection)
                .deleteOne({ scheduleId: id });
            await page.goto(matchPath);
            await expectRoundReturn(page);
            await expectEmptyMatchDetails(page);
            expect(browserErrors).toEqual({ page: [], console: [] });
        });

        test('Should use the remaining team name in the heading and breadcrumb when one name is unavailable', async ({
            page,
            database
        }) => {
            await database.collection(round.detailCollection).updateOne(
                { scheduleId: id },
                { $unset: { 'teamOne.userId': '' } }
            );
            await page.goto(matchPath);

            const main = page.getByRole('main');
            await expect(main.getByRole('heading', { level: 2 })).toHaveText(
                away.teamName
            );
            await expect(
                getBreadcrumbs(page).locator('[aria-current="page"]')
            ).toHaveText(away.teamName);
            await expect(main.getByRole('table')).toHaveCount(2);
        });

        test('Should omit the matchup heading and keep score tables when both team names are unavailable', async ({
            page,
            database
        }) => {
            await database.collection(round.detailCollection).updateOne(
                { scheduleId: id },
                { $unset: { 'teamOne.userId': '', 'teamTwo.userId': '' } }
            );
            await page.goto(matchPath);

            const main = page.getByRole('main');
            await expect(main.getByRole('table')).toHaveCount(2);
            await expect(main.getByRole('heading', { level: 2 })).toHaveCount(0);
            await expect(
                getBreadcrumbs(page).locator('[aria-current="page"]')
            ).toHaveText('mecz');
        });

        test('Should hide saved details before the round is published', async ({
            page,
            database,
            browserErrors
        }) => {
            await database
                .collection(MATCH_DETAIL_SEASON_COLLECTION)
                .updateOne(
                    { isCurrentSeason: true },
                    { $set: { [round.publicationField]: false } }
                );
            await page.goto(matchPath);
            await expectRoundReturn(page);
            await expectEmptyMatchDetails(page);
            expect(browserErrors).toEqual({ page: [], console: [] });
        });

        test('Should keep the set play label, column headers, and trainer for a team with no rider rows', async ({
            page,
            database
        }) => {
            await database.collection(round.detailCollection).updateOne(
                { scheduleId: id },
                {
                    $set: { 'teamOne.players': [] },
                    $unset: { 'teamOne.startingLineupId': '' }
                }
            );
            await page.goto(matchPath);
            const main = page.getByRole('main');
            await expect(main.getByRole('heading', { level: 2 })).toHaveText(
                matchup
            );
            const panel = main.locator('section').filter({
                has: page.getByRole('heading', {
                    level: 3,
                    name: home.teamName
                })
            });
            await expect(panel.locator('p')).toHaveText('Zagrywki:');
            const table = panel.getByRole('table', { name: home.teamName });
            await expect(
                table.getByRole('columnheader', { name: 'bieg' })
            ).toHaveAttribute('colspan', '7');
            await expect(
                table.getByRole('columnheader', { name: /^\d$/ })
            ).toHaveText(heatHeadings);
            await expect(
                table.getByRole('columnheader', { name: 'Zawodnik' })
            ).toBeVisible();
            await expect(
                table.getByRole('columnheader', { name: 'Punkty za zagrywki' })
            ).toBeVisible();
            await expect(table.locator('tbody tr')).toHaveCount(1);
            await expect(table.getByRole('row').last()).toContainText('Trener');
            await expect(
                table
                    .getByRole('row')
                    .last()
                    .getByRole('cell', { name: '0', exact: true })
            ).toHaveCount(3);
        });

        test('Should render the 404 view for an unknown schedule ID or a match in another round or stage', async ({
            page
        }) => {
            for (const path of [
                `${round.path}/mecz/${missingScheduleId}`,
                `${round.wrongRoundPath}/mecz/${matchSlug}`,
                `${round.wrongRoundPath}/mecz/${id.toHexString()}`,
                `${round.path}/mecz/${otherStage.normal.id.toHexString()}`
            ]) {
                await page.goto(path);
                await expect(
                    page.getByRole('heading', { name: '404', exact: true })
                ).toBeVisible();
                await expect(
                    page.locator(E2E_MAIN_SKELETON_SELECTOR)
                ).toHaveCount(0);
            }
        });
    });
}

test('Should refresh each stage independently and hide warmed details after withdrawal', async ({
    page: regularPage,
    context,
    database,
    request
}) => {
    const playoffPage = await context.newPage();
    const regularTotal = getHomeTotal(regularPage);
    const playoffTotal = getHomeTotal(playoffPage);
    const correctedRegularTotal = 67;
    const correctedPlayoffTotal = 72;
    const laterRegularTotal = 69;
    const reloadViews = async () => {
        await Promise.all([regularPage.reload(), playoffPage.reload()]);
    };

    await Promise.all([
        regularPage.goto(
            `${regular.path}/mecz/${regular.normal.id.toHexString()}`
        ),
        playoffPage.goto(
            `${playoff.path}/mecz/${playoff.normal.id.toHexString()}`
        )
    ]);
    await expect(regularTotal).toHaveText(String(regular.normal.homeScore));
    await expect(playoffTotal).toHaveText(String(playoff.normal.homeScore));

    await Promise.all([
        database
            .collection(regular.scheduleCollection)
            .updateOne(
                { _id: regular.normal.id },
                { $set: { userOneScore: correctedRegularTotal } }
            ),
        database
            .collection(playoff.scheduleCollection)
            .updateOne(
                { _id: playoff.normal.id },
                { $set: { userOneScore: correctedPlayoffTotal } }
            )
    ]);
    await reloadViews();
    await expect(regularTotal).toHaveText(String(regular.normal.homeScore));
    await expect(playoffTotal).toHaveText(String(playoff.normal.homeScore));

    await expireCache({ request, tag: regular.tag });
    await reloadViews();
    await expect(regularTotal).toHaveText(String(correctedRegularTotal));
    await expect(playoffTotal).toHaveText(String(playoff.normal.homeScore));

    await database
        .collection(regular.scheduleCollection)
        .updateOne(
            { _id: regular.normal.id },
            { $set: { userOneScore: laterRegularTotal } }
        );
    await expireCache({ request, tag: playoff.tag });
    await reloadViews();
    await expect(regularTotal).toHaveText(String(correctedRegularTotal));
    await expect(playoffTotal).toHaveText(String(correctedPlayoffTotal));

    await database.collection(MATCH_DETAIL_SEASON_COLLECTION).updateOne(
        { isCurrentSeason: true },
        {
            $set: {
                [regular.publicationField]: false,
                [playoff.publicationField]: false
            }
        }
    );
    await reloadViews();
    await expect(regularTotal).toHaveText(String(correctedRegularTotal));
    await expect(playoffTotal).toHaveText(String(correctedPlayoffTotal));

    await expireCache({ request, tag: CACHE_TAGS.season });
    await reloadViews();
    await expect(regularPage.getByRole('heading', { level: 1 })).toHaveText(
        regular.label
    );
    await expect(playoffPage.getByRole('heading', { level: 1 })).toHaveText(
        playoff.label
    );
    await expect(
        getBreadcrumbs(regularPage).getByRole('link', { name: regular.label })
    ).toHaveAttribute('href', regular.path);
    await expect(
        getBreadcrumbs(playoffPage).getByRole('link', { name: playoff.label })
    ).toHaveAttribute('href', playoff.path);
    await Promise.all([
        expectEmptyMatchDetails(regularPage),
        expectEmptyMatchDetails(playoffPage)
    ]);
});
