import type { TribuneFixtureScenarioType } from '@/test-config/tribune-fixture.types';
import type { Locator, Page } from '@playwright/test';

import { expect } from '@playwright/test';

import MegaligaScoresCmsModel from '@/db/models/cms/megaliga-scores-cms';
import ScheduleModel from '@/db/models/games/schedule';
import SchedulePlayoffModel from '@/db/models/games/schedule-playoff';
import SeasonOpsModel from '@/db/models/season-ops';
import { CACHE_TAGS } from '@/services/cache/cache.constants';
import { E2E_HOME_TEAM } from '@/test-config/e2e.constants';
import {
    RESULTS_E2E_CMS,
    RESULTS_E2E_CMS_RECORDS,
    RESULTS_E2E_ROUNDS,
    UNPUBLISHED_SCORE
} from '@/test-config/results-fixture';
import {
    seedTribuneFixture,
    TRIBUNE_E2E_PLAYOFF_SCORES,
    tribuneFixtureTeams
} from '@/test-config/tribune-fixture';
import { expireCache, test as base } from '@/tests-e2e/e2e-test';

const { regular, playoff } = RESULTS_E2E_ROUNDS;
const cmsCollection = MegaligaScoresCmsModel.collection.name;
const { regular: regularCms, playoff: playoffCms } = RESULTS_E2E_CMS_RECORDS;
const { final, thirdPlace } = TRIBUNE_E2E_PLAYOFF_SCORES;
const cmsRecords = Object.values(RESULTS_E2E_CMS_RECORDS);
const cmsRounds = cmsRecords.map(({ roundNumber, seasonStage }) => ({
    roundNumber,
    seasonStage
}));
const [homeTeam, awayTeam] = tribuneFixtureTeams;
const scheduleLabel = 'Terminarz Ekstraligi';
const skeletonSelector = 'main [data-slot="skeleton"]';
const test = base.extend<{
    tribuneScenario: TribuneFixtureScenarioType;
    expectNoRoundErrors: () => Promise<void>;
}>({
    tribuneScenario: ['closed', { option: true }],
    expectNoRoundErrors: async ({ browserErrors, readServerLog }, provide) => {
        await provide(async () => {
            expect(browserErrors).toEqual({ page: [], console: [] });
            expect(await readServerLog()).not.toMatch(
                /Error fetching round (schedule CMS content|matches)/
            );
        });
    }
});
const schedule = (page: Page) =>
    page.getByRole('region', { name: scheduleLabel });
const getTextLineCount = (locator: Locator) => {
    return locator.evaluate(element => {
        const range = document.createRange();
        range.selectNodeContents(element);
        return range.getClientRects().length;
    });
};

function getTableGeometry(table: Locator) {
    return table.evaluate(element => {
        const table = element as HTMLTableElement;
        const { x, y, width } = table.getBoundingClientRect();
        const rows = table.tBodies[0].rows;
        const lastRow = rows[rows.length - 1];
        return {
            left: Math.round(x),
            top: Math.round(y),
            width: Math.round(width),
            columnWidths: Array.from(lastRow.cells, cell =>
                Math.round(cell.getBoundingClientRect().width)
            ),
            rowHeight: Math.round(lastRow.getBoundingClientRect().height)
        };
    });
}

test.beforeEach(async ({ database, request, tribuneScenario }) => {
    await seedTribuneFixture({ database, scenario: tribuneScenario });
    const cms = database.collection(cmsCollection);
    await cms.deleteMany({ $or: cmsRounds });
    // The MongoDB driver adds generated IDs to the inserted objects.
    await cms.insertMany(cmsRecords.map(record => ({ ...record })));
    await expireCache({ request, tag: CACHE_TAGS.publicData });
});

test.afterAll(async ({ database, request }) => {
    await database.collection(cmsCollection).deleteMany({ $or: cmsRounds });
    await seedTribuneFixture({ database, scenario: 'closed' });
    await expireCache({ request, tag: CACHE_TAGS.publicData });
});

const stageRounds = [
    {
        ...regular,
        cmsRecord: regularCms,
        cmsText: RESULTS_E2E_CMS.regular,
        scheduleCollection: ScheduleModel.collection.name,
        scheduleTag: CACHE_TAGS.regularSeasonSchedule,
        scenario: 'closed',
        rows: 6,
        score: '0 : 0'
    },
    {
        ...playoff,
        cmsRecord: playoffCms,
        cmsText: RESULTS_E2E_CMS.playoff,
        scheduleCollection: SchedulePlayoffModel.collection.name,
        scheduleTag: CACHE_TAGS.playoffSchedule,
        scenario: 'playoff',
        rows: 2,
        score: `${final.userOneScore} : ${final.userTwoScore}`
    }
] as const;

for (const round of stageRounds) {
    test.describe(round.label, () => {
        test.use({ tribuneScenario: round.scenario });
        const { roundNumber, seasonStage } = round.cmsRecord;
        const cmsRound = { roundNumber, seasonStage };
        const matchRound = { roundNumber };

        test('Should show the schedule and published scores when opening the round from the menu', async ({
            page,
            hasTouch,
            expectNoRoundErrors
        }) => {
            await page.goto('/trybuna');
            const navigation = page.getByRole('navigation', {
                name: 'Menu główne'
            });
            if (hasTouch) {
                await page.getByRole('button', { name: 'Otwórz menu' }).click();
            }
            await navigation.getByText('Wyniki', { exact: true }).click();
            await navigation
                .getByRole('link', { name: round.menuLabel, exact: true })
                .and(navigation.locator(`[href="${round.path}"]`))
                .click();
            await expect(page).toHaveURL(round.path);
            await expect(page.getByRole('heading', { level: 1 })).toHaveText(
                round.label
            );
            await expect(
                page
                    .getByRole('navigation', { name: 'Ścieżka nawigacji' })
                    .locator('[aria-current="page"]')
            ).toHaveText(round.label);

            await expect(schedule(page)).toContainText(round.cmsText);
            const table = page.getByRole('table', { name: round.label });
            await expect(table.getByRole('columnheader')).toHaveText([
                'Gospodarze',
                'Wynik',
                'Goście'
            ]);
            await expect(table.getByRole('link')).toHaveCount(round.rows);
            const match = table
                .getByRole('row')
                .filter({ hasText: E2E_HOME_TEAM });
            await expect(match.getByRole('cell')).toHaveText([
                E2E_HOME_TEAM,
                round.score,
                awayTeam.teamName
            ]);
            const homeLogo = match
                .getByRole('cell', { name: E2E_HOME_TEAM, exact: true })
                .locator('img');
            const awayLogo = match
                .getByRole('cell', { name: awayTeam.teamName, exact: true })
                .locator('img');
            await expect(homeLogo).toHaveCount(1);
            await expect(awayLogo).toHaveCount(1);
            await expect
                .poll(() =>
                    homeLogo
                        .or(awayLogo)
                        .evaluateAll(images =>
                            images.every(
                                image =>
                                    image instanceof HTMLImageElement &&
                                    image.naturalWidth > 0
                            )
                        )
                )
                .toBe(true);

            const scores = await table.getByRole('link').all();
            const scoreBoxes = await Promise.all(
                scores.map(score => score.boundingBox())
            );
            const firstScore = scoreBoxes[0];
            expect(firstScore).not.toBeNull();
            for (const box of scoreBoxes.slice(1)) {
                expect(box).not.toBeNull();
                expect(box?.x).toBe(firstScore?.x);
                expect(box?.width).toBe(firstScore?.width);
            }
            expect(await getTextLineCount(match.getByRole('link'))).toBe(1);
            if (hasTouch) {
                expect(
                    await getTextLineCount(
                        match.getByText(E2E_HOME_TEAM, { exact: true })
                    )
                ).toBeGreaterThan(1);
            }
            expect(
                await page.evaluate(
                    () =>
                        document.documentElement.scrollWidth ===
                        document.documentElement.clientWidth
                )
            ).toBe(true);
            await expectNoRoundErrors();
        });

        test('Should show published scores when the CMS schedule is missing', async ({
            database,
            request,
            page,
            expectNoRoundErrors
        }) => {
            await database.collection(cmsCollection).deleteOne(cmsRound);
            await expireCache({ request, tag: CACHE_TAGS.scoresCms });

            await page.goto(round.path);
            const table = page.getByRole('table', { name: round.label });
            await expect(table.getByRole('link')).toHaveCount(round.rows);
            await expect(
                table.getByText(round.score, { exact: true })
            ).toBeVisible();
            await expect(schedule(page)).toHaveCount(0);
            await expect(page.locator(skeletonSelector)).toHaveCount(0);
            await expectNoRoundErrors();
        });

        test('Should show the CMS schedule when there are no matches', async ({
            database,
            request,
            page,
            expectNoRoundErrors
        }) => {
            await database
                .collection(round.scheduleCollection)
                .deleteMany(matchRound);
            await expireCache({ request, tag: round.scheduleTag });

            await page.goto(round.path);
            await expect(schedule(page)).toContainText(round.cmsText);
            await expect(page.getByRole('table')).toHaveCount(0);
            await expect(page.locator(skeletonSelector)).toHaveCount(0);
            await expectNoRoundErrors();
        });

        test('Should show the round heading when both panels are missing', async ({
            database,
            request,
            page,
            expectNoRoundErrors
        }) => {
            await Promise.all([
                database.collection(cmsCollection).deleteOne(cmsRound),
                database
                    .collection(round.scheduleCollection)
                    .deleteMany(matchRound)
            ]);
            await expireCache({ request, tag: CACHE_TAGS.scoresCms });
            await expireCache({ request, tag: round.scheduleTag });

            await page.goto(round.path);
            await expect(page.getByRole('heading', { level: 1 })).toHaveText(
                round.label
            );
            await expect(page.locator(skeletonSelector)).toHaveCount(0);
            await expect(schedule(page)).toHaveCount(0);
            await expect(page.getByRole('table')).toHaveCount(0);
            await expectNoRoundErrors();
        });
    });
}

test('Should scroll a long schedule with the keyboard while keeping the scores in place', async ({
    page
}) => {
    await page.goto(regular.path);
    const panel = schedule(page);
    const table = page.getByRole('table', { name: regular.label });
    const lastPairing = panel.getByText(RESULTS_E2E_CMS.lastPairing);
    await panel.focus();
    await expect(panel).toBeFocused();
    await expect(lastPairing).not.toBeInViewport();
    const originalTable = await table.boundingBox();
    expect(originalTable).not.toBeNull();

    await page.keyboard.press('End');
    await expect(lastPairing).toBeInViewport();
    expect(await panel.evaluate(element => element.scrollTop)).toBeGreaterThan(
        0
    );
    expect(await table.boundingBox()).toEqual(originalTable);
});

for (const round of stageRounds) {
    test(`Should keep the ${round.label} results aligned as loading completes`, async ({
        page
    }) => {
        // Hold the real server fallback by blocking the scripts that reveal the streamed content.
        const documentRoute = `**${round.path}`;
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
        await page.goto(round.path);
        await expect(page.getByRole('heading', { level: 1 })).toHaveText(
            round.label
        );
        await expect(
            page
                .getByRole('navigation', { name: 'Ścieżka nawigacji' })
                .locator('[aria-current="page"]')
        ).toHaveText(round.label);
        const fallback = page.locator('main table[aria-hidden="true"]');
        await expect(fallback).toBeVisible();
        await expect(fallback.locator('tbody tr')).toHaveCount(round.rows);
        const loadingGeometry = await getTableGeometry(fallback);

        await page.unroute(documentRoute);
        await page.reload();
        await expect(schedule(page)).toBeVisible();
        const table = page.getByRole('table', { name: round.label });
        await expect(table.getByRole('link')).toHaveCount(round.rows);
        await expect(page.locator(skeletonSelector)).toHaveCount(0);
        expect(await getTableGeometry(table)).toEqual(loadingGeometry);
    });
}

test('Should refresh the schedule and published scores independently', async ({
    database,
    page,
    request
}) => {
    await page.goto(playoff.path);
    const table = page.getByRole('table', { name: playoff.label });
    const match = table.getByRole('row').filter({ hasText: E2E_HOME_TEAM });
    const score = match.getByRole('link');
    await expect(table.getByRole('link')).toHaveText([
        UNPUBLISHED_SCORE,
        UNPUBLISHED_SCORE
    ]);
    await expect(schedule(page)).toContainText(RESULTS_E2E_CMS.playoff);

    const cms = database.collection(cmsCollection);
    const cmsFilter = {
        roundNumber: playoffCms.roundNumber,
        seasonStage: playoffCms.seasonStage
    };
    await cms.updateOne(cmsFilter, {
        $set: { 'content.blocks.0.data.text': RESULTS_E2E_CMS.corrected }
    });
    await database.collection(SchedulePlayoffModel.collection.name).updateOne(
        { roundNumber: playoffCms.roundNumber, userOneId: homeTeam._id },
        // A saved zero and a missing away score must render as 0 : —.
        { $set: { userOneScore: 0 }, $unset: { userTwoScore: '' } }
    );
    await database.collection(SeasonOpsModel.collection.name).updateOne(
        { isCurrentSeason: true },
        {
            $set: {
                [`isScoreCalculatdedPlayoff.${playoffCms.roundNumber}`]: true
            }
        }
    );

    await page.reload();
    await expect(schedule(page)).toContainText(RESULTS_E2E_CMS.playoff);
    await expect(score).toHaveText(UNPUBLISHED_SCORE);

    await expireCache({ request, tag: CACHE_TAGS.scoresCms });
    await page.reload();
    await expect(schedule(page)).toContainText(RESULTS_E2E_CMS.corrected);
    await expect(score).toHaveText(UNPUBLISHED_SCORE);

    await cms.updateOne(cmsFilter, {
        $set: { 'content.blocks.0.data.text': RESULTS_E2E_CMS.rescheduled }
    });
    // The edit changes the match scores and the season publication flag.
    await expireCache({ request, tag: CACHE_TAGS.playoffSchedule });
    await expireCache({ request, tag: CACHE_TAGS.season });
    await page.reload();
    await expect(score).toHaveText('0 : —');
    await expect(
        table.getByText(
            `${thirdPlace.userOneScore} : ${thirdPlace.userTwoScore}`,
            { exact: true }
        )
    ).toBeVisible();
    await expect(schedule(page)).toContainText(RESULTS_E2E_CMS.corrected);

    await expireCache({ request, tag: CACHE_TAGS.scoresCms });
    await page.reload();
    await expect(schedule(page)).toContainText(RESULTS_E2E_CMS.rescheduled);
    await expect(score).toHaveText('0 : —');
});
