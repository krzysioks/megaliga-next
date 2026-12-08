import mongoose from 'mongoose';

import { DBClient } from '@/db/db-client';
import ChampionModel from '@/db/models/champion';
import ChampionGrandPrixModel from '@/db/models/champion-grand-prix';
import DraftOpsModel from '@/db/models/draft/draft-ops';
import DraftOrderDolceModel from '@/db/models/draft/draft-order-dolce';
import DraftOrderGabbanaModel from '@/db/models/draft/draft-order-gabbana';
import DraftOrderPlayoffModel from '@/db/models/draft/draft-order-playoff';
import ScheduleModel from '@/db/models/games/schedule';
import SchedulePlayoffModel from '@/db/models/games/schedule-playoff';
import HistoryModel from '@/db/models/history/history';
import HistoryChampionModel from '@/db/models/history/history-champion';
import HistoryGrandPrixChampionModel from '@/db/models/history/history-grand-prix-champion';
import HistoryTeamModel from '@/db/models/history/history-team';
import LigueGroupsModel from '@/db/models/ligue-groups';
import SeasonOpsModel from '@/db/models/season-ops';
import UserModel from '@/db/models/user';
import {
    getChampionHistory,
    getCurrentChampions,
    getLatestResults,
    getLatestResultsRound,
    getDraftOrder,
    getDraftOps
} from '@/services/trybuna';

jest.mock('next/cache', () => ({ cacheLife: jest.fn(), cacheTag: jest.fn() }));

const users = [
    {
        username: 'amber',
        teamName: 'Amber Speedway',
        coachName: 'Amber Coach',
        logoUrl: '/media/logos/amber.webp',
        email: 'amber@example.com'
    },
    {
        username: 'cobalt',
        teamName: 'Cobalt Speedway',
        coachName: 'Cobalt Coach',
        logoUrl: '/media/logos/cobalt.webp',
        email: 'cobalt@example.com'
    }
];

async function seedUsers() {
    return UserModel.insertMany(
        users.map(user => ({ ...user, password: 'Password1!' }))
    );
}

async function clearFixtures() {
    await Promise.all([
        UserModel.deleteMany(),
        ChampionModel.deleteMany(),
        ChampionGrandPrixModel.deleteMany(),
        DraftOpsModel.deleteMany(),
        DraftOrderDolceModel.deleteMany(),
        DraftOrderGabbanaModel.deleteMany(),
        DraftOrderPlayoffModel.deleteMany(),
        ScheduleModel.deleteMany(),
        SchedulePlayoffModel.deleteMany(),
        HistoryModel.deleteMany(),
        HistoryChampionModel.deleteMany(),
        HistoryGrandPrixChampionModel.deleteMany(),
        HistoryTeamModel.deleteMany(),
        LigueGroupsModel.deleteMany(),
        SeasonOpsModel.deleteMany()
    ]);
}

async function seedResults() {
    const [dolce, gabbana, intergroup] = await LigueGroupsModel.create([
        { groupName: 'dolce' },
        { groupName: 'gabbana' },
        { groupName: 'dolce&gabbana' }
    ]);
    const season = await SeasonOpsModel.create({
        name: '2026',
        isCurrentSeason: true,
        numberOfGroups: 2,
        isScoreCalculatded: { 1: true }
    });
    const teams = await UserModel.insertMany(
        Array.from({ length: 12 }, (_, index) => {
            const user = users[index % users.length];
            return {
                ...user,
                username: `${user.username}-${index}`,
                email: `${index}-${user.email}`,
                password: 'Password1!'
            };
        })
    );
    const rounds = await ScheduleModel.insertMany(
        [8, 3, 2, 11].flatMap(roundNumber => {
            return Array.from({ length: 6 }, (_, index) => {
                const group = index < 3 ? dolce : gabbana;
                return {
                    roundNumber,
                    ligueGroupsId: (roundNumber === 11
                        ? intergroup
                        : group
                    )._id.toString(),
                    userOneId: teams[index * 2]._id.toString(),
                    userTwoId: teams[index * 2 + 1]._id.toString(),
                    userOneScore: index === 0 ? 0 : 61,
                    userTwoScore: 54
                };
            });
        })
    );
    await SchedulePlayoffModel.insertMany(
        ['final', '3rdplace'].map((stage, index) => {
            return {
                roundNumber: 4,
                stage,
                userOneId: teams[index * 2]._id.toString(),
                userTwoId: teams[index * 2 + 1]._id.toString(),
                userOneSeed: index * 2 + 1,
                userTwoSeed: index * 2 + 2,
                userOneScore: 61,
                userTwoScore: 54
            };
        })
    );
    return { season, roundEightMatch: rounds[0], dolce, gabbana, intergroup };
}

async function seedChampionHistory() {
    const [older, newer] = await SeasonOpsModel.create([
        { name: '2024', numberOfGroups: 2 },
        { name: '2025', numberOfGroups: 2 }
    ]);
    const archive = await HistoryModel.create({ season: newer._id.toString() });
    const teams = await HistoryTeamModel.insertMany(
        [
            {
                name: 'Former Cobalt',
                coachName: 'Cobalt Coach',
                logoUrl: '/media/logos/old-cobalt.webp'
            },
            {
                name: 'Former Amber',
                coachName: 'Amber Coach',
                logoUrl: '/media/logos/old-amber.webp'
            }
        ].map(team => ({ ...team, historyId: archive._id.toString() }))
    );
    const rows = [
        { season: older._id.toString(), teamId: teams[0]._id.toString() },
        { season: newer._id.toString(), teamId: teams[0]._id.toString() },
        { season: newer._id.toString(), teamId: teams[1]._id.toString() }
    ];
    await Promise.all([
        HistoryChampionModel.insertMany(rows),
        HistoryGrandPrixChampionModel.insertMany(rows)
    ]);
}

beforeAll(async () => {
    await new DBClient().connect();
});

describe('getDraftOps', () => {
    test('Should omit draft visibility after a configuration read fails and retry the next read', async () => {
        await DraftOpsModel.create({ playoffDraftWindowOpen: true });
        jest.spyOn(DraftOpsModel, 'getDraftConfig').mockRejectedValueOnce(
            new Error('Temporary database failure')
        );

        expect(await getDraftOps()).toBeNull();
        expect(await getDraftOps()).toBe('playoff');
    });

    test('Should return no visible draft when configuration is absent or both windows are closed', async () => {
        expect(await getDraftOps()).toBeNull();
        await DraftOpsModel.create({ draftRound1OrderLotteryOpen: true });

        expect(await getDraftOps()).toBeNull();
    });

    test.each([
        { config: { draftWindowOpen: true }, visibility: 'regularSeason' },
        { config: { playoffDraftWindowOpen: true }, visibility: 'playoff' }
    ])(
        'Should identify the open $visibility draft window',
        async ({ config, visibility }) => {
            await DraftOpsModel.create(config);

            expect(await getDraftOps()).toBe(visibility);
        }
    );
});

describe('getDraftOrder', () => {
    test('Should return no draft orders when the draft window configuration is unavailable', async () => {
        jest.spyOn(DraftOpsModel, 'getDraftConfig').mockRejectedValueOnce(
            new Error('Temporary database failure')
        );

        expect(await getDraftOrder()).toEqual([]);
    });

    test('Should return no draft orders when the configuration is absent or both windows are closed', async () => {
        expect(await getDraftOrder()).toEqual([]);
        const [amber] = await seedUsers();
        await DraftOpsModel.create({ draftRound1OrderLotteryOpen: true });
        await DraftOrderDolceModel.create({
            userId: amber._id.toString(),
            draftOrder: 1
        });

        expect(await getDraftOrder()).toEqual([]);
    });

    test('Should return the ordered draft rows for the open window and keep available groups visible', async () => {
        const [amber, cobalt] = await seedUsers();
        const draft = await DraftOpsModel.create({ draftWindowOpen: true });
        await DraftOrderDolceModel.insertMany([
            { userId: amber._id.toString(), draftOrder: 8 },
            { userId: cobalt._id.toString(), draftOrder: 2 }
        ]);
        await DraftOrderGabbanaModel.create({
            userId: amber._id.toString(),
            draftOrder: 3
        });
        await DraftOrderPlayoffModel.create({
            userId: cobalt._id.toString(),
            draftOrder: 1
        });

        const dolce = {
            group: 'dolce',
            rows: [
                { teamName: 'Cobalt Speedway', draftOrder: 2 },
                { teamName: 'Amber Speedway', draftOrder: 8 }
            ]
        };
        expect(await getDraftOrder()).toEqual([
            dolce,
            {
                group: 'gabbana',
                rows: [{ teamName: 'Amber Speedway', draftOrder: 3 }]
            }
        ]);

        jest.spyOn(
            DraftOrderGabbanaModel,
            'getDraftOrder'
        ).mockRejectedValueOnce(new Error('Temporary database failure'));
        expect(await getDraftOrder()).toEqual([dolce]);
        await DraftOrderGabbanaModel.deleteMany();
        expect(await getDraftOrder()).toEqual([dolce]);

        await draft.updateOne({
            draftWindowOpen: false,
            playoffDraftWindowOpen: true
        });
        expect(await getDraftOrder()).toEqual([
            {
                group: 'playoff',
                rows: [{ teamName: 'Cobalt Speedway', draftOrder: 1 }]
            }
        ]);
    });

    test('Should use the supplied draft visibility without reading a different window configuration', async () => {
        const [amber] = await seedUsers();
        await DraftOpsModel.create({ draftWindowOpen: true });
        await DraftOrderPlayoffModel.create({
            userId: amber._id.toString(),
            draftOrder: 1
        });
        const getDraftConfig = jest.spyOn(DraftOpsModel, 'getDraftConfig');

        expect(await getDraftOrder('playoff')).toEqual([
            {
                group: 'playoff',
                rows: [{ teamName: 'Amber Speedway', draftOrder: 1 }]
            }
        ]);
        expect(await getDraftOrder(null)).toEqual([]);
        expect(getDraftConfig).not.toHaveBeenCalled();
    });
});

beforeEach(async () => {
    jest.spyOn(console, 'error').mockImplementation(() => {});
    await clearFixtures();
});

afterEach(() => {
    jest.restoreAllMocks();
});

afterAll(async () => {
    await clearFixtures();
    await mongoose.disconnect();
});

describe('getCurrentChampions', () => {
    const champions = {
        megaliga: {
            coachName: 'Amber Coach',
            teamName: 'Amber Speedway',
            logoUrl: '/media/logos/amber.webp'
        },
        grandPrix: { coachName: 'Cobalt Coach' }
    };

    test.each([
        { champion: 'megaliga', model: ChampionModel },
        { champion: 'grandPrix', model: ChampionGrandPrixModel }
    ])(
        'Should omit an unavailable $champion champion and retry the read',
        async ({ champion, model }) => {
            const [amber, cobalt] = await seedUsers();
            await ChampionModel.create({ userId: amber._id.toString() });
            await ChampionGrandPrixModel.create({
                userId: cobalt._id.toString()
            });
            jest.spyOn(model, 'getChampion').mockRejectedValueOnce(
                new Error('Temporary database failure')
            );

            expect(await getCurrentChampions()).toEqual({
                ...champions,
                [champion]: null
            });
            expect(await getCurrentChampions()).toEqual(champions);
        }
    );

    test('Should return each champion when the other champion is missing', async () => {
        const [amber, cobalt] = await seedUsers();
        await ChampionGrandPrixModel.create({ userId: cobalt._id.toString() });

        expect(await getCurrentChampions()).toEqual({
            ...champions,
            megaliga: null
        });

        await ChampionGrandPrixModel.deleteMany();
        await ChampionModel.create({ userId: amber._id.toString() });

        expect(await getCurrentChampions()).toEqual({
            ...champions,
            grandPrix: null
        });
    });
});

describe('getLatestResultsRound', () => {
    test('Should omit latest round metadata after a season read fails and retry the next read', async () => {
        jest.spyOn(SeasonOpsModel, 'findOne').mockImplementationOnce(() => {
            throw new Error('Temporary database failure');
        });

        expect(await getLatestResultsRound()).toBeNull();
        const season = await SeasonOpsModel.create({
            name: '2026',
            isCurrentSeason: true,
            numberOfGroups: 2,
            isScoreCalculatded: { 8: true },
            firstPublishedAt: { regularSeason: { 8: new Date('2026-06-01') } }
        });

        expect(await getLatestResultsRound()).toEqual({
            seasonId: season._id.toString(),
            seasonName: '2026',
            stage: 'regularSeason',
            roundNumber: 8,
            showGroupNames: false
        });
    });

    test('Should return no round metadata when there is no current season or published round', async () => {
        expect(await getLatestResultsRound()).toBeNull();
        await SeasonOpsModel.create({
            name: '2026',
            isCurrentSeason: true,
            numberOfGroups: 2
        });

        expect(await getLatestResultsRound()).toBeNull();
    });

    test.each([
        {
            stage: 'regularSeason',
            roundNumber: 8,
            regularPublishedAt: '2026-06-02',
            playoffPublishedAt: '2026-06-01'
        },
        {
            stage: 'playoff',
            roundNumber: 4,
            regularPublishedAt: '2026-06-01',
            playoffPublishedAt: '2026-06-02'
        }
    ])(
        'Should identify the latest published $stage round without loading match results',
        async ({
            stage,
            roundNumber,
            regularPublishedAt,
            playoffPublishedAt
        }) => {
            const season = await SeasonOpsModel.create({
                name: '2026',
                isCurrentSeason: true,
                numberOfGroups: 2,
                showGroupNames: true,
                isScoreCalculatded: { 8: true },
                isScoreCalculatdedPlayoff: { 4: true },
                firstPublishedAt: {
                    regularSeason: { 8: new Date(regularPublishedAt) },
                    playoff: { 4: new Date(playoffPublishedAt) }
                }
            });
            const getRegularSchedule = jest.spyOn(
                ScheduleModel,
                'getScheduleByRound'
            );
            const getPlayoffSchedule = jest.spyOn(
                SchedulePlayoffModel,
                'getScheduleByRound'
            );

            expect(await getLatestResultsRound()).toEqual({
                seasonId: season._id.toString(),
                seasonName: '2026',
                stage,
                roundNumber,
                showGroupNames: true
            });
            expect(getRegularSchedule).not.toHaveBeenCalled();
            expect(getPlayoffSchedule).not.toHaveBeenCalled();
        }
    );
});

describe('getLatestResults', () => {
    test('Should omit latest results after a schedule read fails and return them on the next read', async () => {
        const { season } = await seedResults();
        await SeasonOpsModel.setRoundScoreCalculationDate(
            season._id,
            8,
            'regularSeason'
        );
        jest.spyOn(ScheduleModel, 'getScheduleByRound').mockRejectedValueOnce(
            new Error('Temporary database failure')
        );

        expect(await getLatestResults()).toBeNull();
        expect(await getLatestResults()).toMatchObject({
            stage: 'regularSeason',
            roundNumber: 8
        });
    });

    test('Should return null when no round is published or the published schedule is incomplete', async () => {
        expect(await getLatestResults()).toBeNull();
        const { season, roundEightMatch } = await seedResults();
        expect(await getLatestResults()).toBeNull();

        await SeasonOpsModel.setRoundScoreCalculationDate(
            season._id,
            8,
            'regularSeason'
        );
        await ScheduleModel.deleteOne({ _id: roundEightMatch._id });
        expect(await getLatestResults()).toBeNull();

        await ScheduleModel.deleteMany({ roundNumber: 8 });
        expect(await getLatestResults()).toBeNull();
    });

    test('Should return all six scheduled matches when a score is missing and preserve a saved zero', async () => {
        const { season, roundEightMatch } = await seedResults();
        await SeasonOpsModel.setRoundScoreCalculationDate(
            season._id,
            8,
            'regularSeason'
        );
        await ScheduleModel.updateOne(
            { _id: roundEightMatch._id },
            { $unset: { userTwoScore: 1 } }
        );

        const results = await getLatestResults();
        const matches = results?.groups.flatMap(group => group.matches);
        expect(matches).toHaveLength(6);
        expect(matches).toContainEqual(
            expect.objectContaining({
                id: roundEightMatch._id.toString(),
                userOneScore: 0,
                userTwoScore: null
            })
        );
    });

    test('Should show the most recently first-published round across stages and temporarily exclude a round under correction', async () => {
        const { season, roundEightMatch, dolce, gabbana, intergroup } =
            await seedResults();
        await season.updateSeason({
            firstPublishedAt: { regularSeason: { 8: new Date('2026-04-15') } }
        });
        await SeasonOpsModel.setRoundScoreCalculationDate(
            season._id,
            8,
            'regularSeason'
        );

        const roundEight = await getLatestResults();
        expect(roundEight).toMatchObject({
            seasonId: season._id.toString(),
            seasonName: '2026',
            stage: 'regularSeason',
            roundNumber: 8,
            showGroupNames: false
        });
        expect(roundEight?.groups.flatMap(group => group.matches)).toHaveLength(
            6
        );
        expect(roundEight?.groups[0].matches).toContainEqual({
            id: roundEightMatch._id.toString(),
            userOne: {
                teamName: 'Amber Speedway',
                logoUrl: '/media/logos/amber.webp'
            },
            userTwo: {
                teamName: 'Cobalt Speedway',
                logoUrl: '/media/logos/cobalt.webp'
            },
            userOneScore: 0,
            userTwoScore: 54
        });

        await SeasonOpsModel.updateOne(
            { _id: season._id },
            {
                $set: {
                    'firstPublishedAt.regularSeason.3': new Date('2026-04-22'),
                    showGroupNames: true
                }
            }
        );
        await SeasonOpsModel.setRoundScoreCalculationDate(
            season._id,
            3,
            'regularSeason'
        );
        const roundThree = await getLatestResults();
        expect(roundThree).toMatchObject({
            roundNumber: 3,
            showGroupNames: true
        });
        expect(
            roundThree?.groups.map(group => [
                group.id,
                group.name,
                group.matches.length
            ])
        ).toEqual([
            [dolce._id.toString(), 'dolce', 3],
            [gabbana._id.toString(), 'gabbana', 3]
        ]);

        await SeasonOpsModel.updateOne(
            { _id: season._id },
            {
                $set: {
                    'firstPublishedAt.regularSeason.2': new Date('2026-04-29'),
                    'firstPublishedAt.regularSeason.11': new Date('2026-05-06'),
                    'firstPublishedAt.playoff.4': new Date('2026-05-01')
                }
            }
        );
        await SeasonOpsModel.setRoundScoreCalculationDate(
            season._id,
            2,
            'regularSeason'
        );
        expect(await getLatestResults()).toMatchObject({ roundNumber: 2 });
        await SeasonOpsModel.invalidateScoreCalculationByRound(
            2,
            'regularSeason'
        );
        expect(await getLatestResults()).toMatchObject({ roundNumber: 3 });
        await SeasonOpsModel.invalidateScoreCalculationByRound(
            8,
            'regularSeason'
        );
        await SeasonOpsModel.setRoundScoreCalculationDate(
            season._id,
            8,
            'regularSeason'
        );
        expect(await getLatestResults()).toMatchObject({ roundNumber: 3 });

        await SeasonOpsModel.setRoundScoreCalculationDate(
            season._id,
            4,
            'playoff'
        );
        const playoffRound = await getLatestResults();
        expect(playoffRound).toMatchObject({
            stage: 'playoff',
            roundNumber: 4
        });
        expect(
            playoffRound?.groups.map(group => [
                group.id,
                group.name,
                group.matches.length
            ])
        ).toEqual([
            ['final', 'final', 1],
            ['3rdplace', '3rdplace', 1]
        ]);

        await SeasonOpsModel.setRoundScoreCalculationDate(
            season._id,
            11,
            'regularSeason'
        );
        const intergroupRound = await getLatestResults();
        expect(intergroupRound).toMatchObject({
            stage: 'regularSeason',
            roundNumber: 11
        });
        expect(
            intergroupRound?.groups.map(group => [
                group.id,
                group.name,
                group.matches.length
            ])
        ).toEqual([[intergroup._id.toString(), 'dolce&gabbana', 6]]);
    });
});

describe('getChampionHistory', () => {
    test.each([
        {
            history: 'megaliga',
            otherHistory: 'grandPrix',
            model: HistoryChampionModel
        },
        {
            history: 'grandPrix',
            otherHistory: 'megaliga',
            model: HistoryGrandPrixChampionModel
        }
    ] as const)(
        'Should omit unavailable $history history and retry the read',
        async ({ history, otherHistory, model }) => {
            await seedChampionHistory();
            jest.spyOn(model, 'getChampionsHistory').mockRejectedValueOnce(
                new Error('Temporary database failure')
            );

            const firstRead = await getChampionHistory();
            expect(firstRead[history]).toBeNull();
            expect(firstRead[otherHistory]).toHaveLength(3);
            expect((await getChampionHistory())[history]).toHaveLength(3);
        }
    );

    test('Should return empty champion histories when no champions have been archived', async () => {
        expect(await getChampionHistory()).toEqual({
            megaliga: [],
            grandPrix: []
        });
    });

    test('Should return archived names and logos in descending season order and retain two champions from the same season', async () => {
        await seedChampionHistory();
        const megaliga = [
            {
                seasonName: '2025',
                teamName: 'Former Amber',
                logoUrl: '/media/logos/old-amber.webp'
            },
            {
                seasonName: '2025',
                teamName: 'Former Cobalt',
                logoUrl: '/media/logos/old-cobalt.webp'
            },
            {
                seasonName: '2024',
                teamName: 'Former Cobalt',
                logoUrl: '/media/logos/old-cobalt.webp'
            }
        ];
        const grandPrix = [
            {
                seasonName: '2025',
                coachName: 'Amber Coach',
                logoUrl: '/media/logos/old-amber.webp'
            },
            {
                seasonName: '2025',
                coachName: 'Cobalt Coach',
                logoUrl: '/media/logos/old-cobalt.webp'
            },
            {
                seasonName: '2024',
                coachName: 'Cobalt Coach',
                logoUrl: '/media/logos/old-cobalt.webp'
            }
        ];
        expect(await getChampionHistory()).toEqual({ megaliga, grandPrix });
    });
});
