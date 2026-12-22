import mongoose from 'mongoose';

import { DBClient } from '@/db/db-client';
import MegaligaScoresCmsModel from '@/db/models/cms/megaliga-scores-cms';
import ScheduleModel from '@/db/models/games/schedule';
import SchedulePlayoffModel from '@/db/models/games/schedule-playoff';
import LigueGroupsModel from '@/db/models/ligue-groups';
import SeasonOpsModel from '@/db/models/season-ops';
import UserModel from '@/db/models/user';
import { getRoundMatchIdBySlug, getRoundResults } from '@/services/results';

jest.mock('next/cache', () => ({ cacheLife: jest.fn(), cacheTag: jest.fn() }));

const megaligaRound = { roundNumber: 1, seasonStage: 'regularSeason' } as const;
const playoffRound = { roundNumber: 1, seasonStage: 'playoff' } as const;

const megaligaCmsContent = {
    blocks: [{ type: 'paragraph', data: { text: 'Terminarz Megaligi' } }]
};
const playoffCmsContent = {
    blocks: [{ type: 'paragraph', data: { text: 'Terminarz playoff' } }]
};

const homeTeam = {
    teamName: 'Amber Speedway',
    logoUrl: '/media/logos/amber.webp'
};
const awayTeam = {
    teamName: 'Cobalt Speedway',
    logoUrl: '/media/logos/cobalt.webp'
};

async function seedTeams() {
    const [home, away] = await UserModel.insertMany([
        {
            ...homeTeam,
            username: 'amber',
            coachName: 'Amber Coach',
            email: 'amber@example.com',
            password: 'Password1!'
        },
        {
            ...awayTeam,
            username: 'cobalt',
            coachName: 'Cobalt Coach',
            email: 'cobalt@example.com',
            password: 'Password1!'
        }
    ]);
    return { userOneId: home._id.toString(), userTwoId: away._id.toString() };
}

async function seedPlayoffMatch() {
    const teams = await seedTeams();
    await SeasonOpsModel.create({
        name: '2026',
        numberOfGroups: 2,
        isCurrentSeason: true,
        isScoreCalculatdedPlayoff: { 1: true }
    });
    return SchedulePlayoffModel.create({
        ...teams,
        roundNumber: 1,
        stage: 'semifinal',
        userOneSeed: 1,
        userTwoSeed: 4,
        userOneScore: 52,
        userTwoScore: 36
    });
}

async function clearFixtures() {
    await Promise.all([
        MegaligaScoresCmsModel.deleteMany(),
        ScheduleModel.deleteMany(),
        SchedulePlayoffModel.deleteMany(),
        LigueGroupsModel.deleteMany(),
        SeasonOpsModel.deleteMany(),
        UserModel.deleteMany()
    ]);
}

beforeAll(async () => {
    await new DBClient().connect();
});

beforeEach(async () => {
    await clearFixtures();
    jest.spyOn(console, 'error').mockImplementation(() => {});
});

afterEach(() => {
    jest.restoreAllMocks();
});

afterAll(async () => {
    await clearFixtures();
    await mongoose.disconnect();
});

describe('getRoundMatchIdBySlug', () => {
    test('Should report an unavailable match lookup on a database read error', async () => {
        const error = new Error('Temporary error reading playoff matches');
        jest.spyOn(SchedulePlayoffModel, 'getScheduleByRound').mockRejectedValueOnce(
            error
        );

        await expect(
            getRoundMatchIdBySlug({
                ...playoffRound,
                slug: 'amber-speedway-vs-cobalt-speedway'
            })
        ).resolves.toBeUndefined();
        expect(console.error).toHaveBeenCalledWith(
            'Error fetching round matches:',
            error
        );
    });

    test('Should reject an ambiguous slug for duplicate matchups in the same round', async () => {
        const match = await seedPlayoffMatch();
        await SchedulePlayoffModel.create({
            userOneId: match.userOneId,
            userTwoId: match.userTwoId,
            roundNumber: playoffRound.roundNumber,
            stage: 'semifinal',
            userOneSeed: 1,
            userTwoSeed: 4
        });

        await expect(
            getRoundMatchIdBySlug({
                ...playoffRound,
                slug: 'amber-speedway-vs-cobalt-speedway'
            })
        ).resolves.toBeNull();
    });

    test('Should resolve a Polish team name slug within its own stage and round', async () => {
        const match = await seedPlayoffMatch();
        await UserModel.updateOne(
            { _id: match.userOneId },
            { teamName: 'Łódź & Śląsk!' }
        );
        const slug = 'lodz-slask-vs-cobalt-speedway';

        await expect(
            getRoundMatchIdBySlug({ ...megaligaRound, slug })
        ).resolves.toBeNull();
        await expect(
            getRoundMatchIdBySlug({ ...playoffRound, roundNumber: 2, slug })
        ).resolves.toBeNull();
        await expect(
            getRoundMatchIdBySlug({ ...playoffRound, slug })
        ).resolves.toBe(match.id);
    });
});

describe('getRoundResults', () => {
    test('Should keep matches available during a CMS read error and return the content after recovery', async () => {
        const match = await seedPlayoffMatch();
        await MegaligaScoresCmsModel.create({
            ...playoffRound,
            content: playoffCmsContent
        });
        const error = new Error('Temporary error reading CMS content');
        jest.spyOn(MegaligaScoresCmsModel, 'findOne').mockImplementationOnce(
            () => {
                throw error;
            }
        );

        const result = await getRoundResults(playoffRound);
        expect(result).toStrictEqual({
            cmsContent: null,
            matches: [
                {
                    id: match._id.toString(),
                    userOne: homeTeam,
                    userTwo: awayTeam,
                    userOneScore: 52,
                    userTwoScore: 36
                }
            ]
        });
        expect(console.error).toHaveBeenCalledWith(
            'Error fetching round schedule CMS content:',
            error
        );
        await expect(getRoundResults(playoffRound)).resolves.toStrictEqual({
            cmsContent: playoffCmsContent,
            matches: result.matches
        });
    });

    test.each(['schedule', 'publication'] as const)(
        'Should keep CMS content available during a %s read error and return matches after recovery',
        async failedRead => {
            const match = await seedPlayoffMatch();
            await MegaligaScoresCmsModel.create({
                ...playoffRound,
                content: playoffCmsContent
            });
            const error = new Error(`Temporary error reading ${failedRead}`);
            const throwReadError = () => {
                throw error;
            };
            if (failedRead === 'schedule') {
                jest.spyOn(SchedulePlayoffModel, 'find').mockImplementationOnce(
                    throwReadError
                );
            } else {
                jest.spyOn(SeasonOpsModel, 'findOne').mockImplementationOnce(
                    throwReadError
                );
            }

            await expect(getRoundResults(playoffRound)).resolves.toStrictEqual({
                cmsContent: playoffCmsContent,
                matches: []
            });
            expect(console.error).toHaveBeenCalledWith(
                'Error fetching round matches:',
                error
            );
            await expect(getRoundResults(playoffRound)).resolves.toStrictEqual({
                cmsContent: playoffCmsContent,
                matches: [
                    {
                        id: match._id.toString(),
                        userOne: homeTeam,
                        userTwo: awayTeam,
                        userOneScore: 52,
                        userTwoScore: 36
                    }
                ]
            });
        }
    );

    test.each(['group', 'schedule'] as const)(
        'Should keep CMS content available during a Megaliga %s read error and return matches after recovery',
        async failedRead => {
            const teams = await seedTeams();
            const group = await LigueGroupsModel.create({ groupName: 'dolce' });
            await SeasonOpsModel.create({
                name: '2026',
                numberOfGroups: 2,
                isCurrentSeason: true,
                isScoreCalculatded: { 1: true }
            });
            const match = await ScheduleModel.create({
                ...teams,
                ligueGroupsId: group._id.toString(),
                roundNumber: 1,
                userOneScore: 45,
                userTwoScore: 37
            });
            await MegaligaScoresCmsModel.create({
                ...megaligaRound,
                content: megaligaCmsContent
            });
            const error = new Error(
                `Temporary error reading Megaliga ${failedRead}`
            );
            const throwReadError = () => {
                throw error;
            };
            if (failedRead === 'group') {
                jest.spyOn(LigueGroupsModel, 'find').mockImplementationOnce(
                    throwReadError
                );
            } else {
                jest.spyOn(ScheduleModel, 'find').mockImplementationOnce(
                    throwReadError
                );
            }

            await expect(getRoundResults(megaligaRound)).resolves.toStrictEqual(
                {
                    cmsContent: megaligaCmsContent,
                    matches: []
                }
            );
            expect(console.error).toHaveBeenCalledWith(
                'Error fetching round matches:',
                error
            );
            await expect(getRoundResults(megaligaRound)).resolves.toStrictEqual(
                {
                    cmsContent: megaligaCmsContent,
                    matches: [
                        {
                            id: match._id.toString(),
                            userOne: homeTeam,
                            userTwo: awayTeam,
                            userOneScore: 45,
                            userTwoScore: 37
                        }
                    ]
                }
            );
        }
    );

    test('Should keep scheduled games without scores when no current season is saved', async () => {
        const match = await seedPlayoffMatch();
        await SeasonOpsModel.deleteMany();

        await expect(getRoundResults(playoffRound)).resolves.toStrictEqual({
            cmsContent: null,
            matches: [
                {
                    id: match._id.toString(),
                    userOne: homeTeam,
                    userTwo: awayTeam,
                    userOneScore: null,
                    userTwoScore: null
                }
            ]
        });
        expect(console.error).not.toHaveBeenCalled();
    });

    test('Should return the CMS content for the requested stage and round without matches', async () => {
        await MegaligaScoresCmsModel.insertMany([
            { ...megaligaRound, roundNumber: 2, content: playoffCmsContent },
            { ...playoffRound, roundNumber: 2, content: megaligaCmsContent },
            { ...megaligaRound, content: megaligaCmsContent },
            { ...playoffRound, content: playoffCmsContent }
        ]);

        await expect(getRoundResults(megaligaRound)).resolves.toStrictEqual({
            cmsContent: megaligaCmsContent,
            matches: []
        });
        await expect(getRoundResults(playoffRound)).resolves.toStrictEqual({
            cmsContent: playoffCmsContent,
            matches: []
        });
        expect(console.error).not.toHaveBeenCalled();
    });

    test('Should keep round 1 games in their own stages and withhold unpublished scores', async () => {
        const playoffMatch = await seedPlayoffMatch();
        const group = await LigueGroupsModel.create({ groupName: 'dolce' });
        const megaligaMatch = await ScheduleModel.create({
            userOneId: playoffMatch.userTwoId,
            userTwoId: playoffMatch.userOneId,
            ligueGroupsId: group._id.toString(),
            roundNumber: 1,
            userOneScore: 45,
            userTwoScore: 37
        });

        await expect(getRoundResults(megaligaRound)).resolves.toStrictEqual({
            cmsContent: null,
            matches: [
                {
                    id: megaligaMatch._id.toString(),
                    userOne: awayTeam,
                    userTwo: homeTeam,
                    userOneScore: null,
                    userTwoScore: null
                }
            ]
        });
        await expect(getRoundResults(playoffRound)).resolves.toStrictEqual({
            cmsContent: null,
            matches: [
                {
                    id: playoffMatch._id.toString(),
                    userOne: homeTeam,
                    userTwo: awayTeam,
                    userOneScore: 52,
                    userTwoScore: 36
                }
            ]
        });
        expect(console.error).not.toHaveBeenCalled();
    });

    test('Should return a partial Megaliga round across groups with a published zero and a missing score', async () => {
        const teams = await seedTeams();
        const [crossGroup, gabbana, dolce] = await LigueGroupsModel.create([
            { groupName: 'dolce&gabbana' },
            { groupName: 'gabbana' },
            { groupName: 'dolce' }
        ]);
        await SeasonOpsModel.create({
            name: '2026',
            numberOfGroups: 2,
            isCurrentSeason: true,
            isScoreCalculatded: { 1: true }
        });
        const [crossGroupMatch, gabbanaMatch, dolceMatch] =
            await ScheduleModel.insertMany([
                {
                    ...teams,
                    ligueGroupsId: crossGroup._id,
                    roundNumber: 1,
                    userOneScore: 52,
                    userTwoScore: 36
                },
                {
                    ...teams,
                    ligueGroupsId: gabbana._id,
                    roundNumber: 1,
                    userOneScore: 0
                },
                {
                    ...teams,
                    ligueGroupsId: dolce._id,
                    roundNumber: 1,
                    userOneScore: 49,
                    userTwoScore: 40
                },
                { ...teams, ligueGroupsId: dolce._id, roundNumber: 2 }
            ]);

        await expect(getRoundResults(megaligaRound)).resolves.toStrictEqual({
            cmsContent: null,
            matches: [
                {
                    id: dolceMatch._id.toString(),
                    userOne: homeTeam,
                    userTwo: awayTeam,
                    userOneScore: 49,
                    userTwoScore: 40
                },
                {
                    id: crossGroupMatch._id.toString(),
                    userOne: homeTeam,
                    userTwo: awayTeam,
                    userOneScore: 52,
                    userTwoScore: 36
                },
                {
                    id: gabbanaMatch._id.toString(),
                    userOne: homeTeam,
                    userTwo: awayTeam,
                    userOneScore: 0,
                    userTwoScore: null
                }
            ]
        });
    });

    test('Should return the selected playoff games and keep their rows after scores are withdrawn', async () => {
        const teams = await seedTeams();
        await SeasonOpsModel.create({
            name: '2026',
            numberOfGroups: 2,
            isCurrentSeason: true,
            isScoreCalculatdedPlayoff: { 3: true, 4: true }
        });
        const final = { ...teams, stage: 'final', userOneSeed: 1, userTwoSeed: 2 };
        const [finalMatch, thirdPlaceMatch] =
            await SchedulePlayoffModel.insertMany([
                { ...final, roundNumber: 3, userOneScore: 62, userTwoScore: 28 },
                {
                    userOneId: teams.userTwoId,
                    userTwoId: teams.userOneId,
                    stage: '3rdplace',
                    roundNumber: 3,
                    userOneSeed: 3,
                    userTwoSeed: 4,
                    userOneScore: 41,
                    userTwoScore: 48
                },
                { ...final, roundNumber: 4, userOneScore: 30, userTwoScore: 60 }
            ]);
        const round = { ...playoffRound, roundNumber: 3 };
        const finalTeams = {
            id: finalMatch._id.toString(),
            userOne: homeTeam,
            userTwo: awayTeam
        };
        const thirdPlaceTeams = {
            id: thirdPlaceMatch._id.toString(),
            userOne: awayTeam,
            userTwo: homeTeam
        };

        await expect(getRoundResults(round)).resolves.toStrictEqual({
            cmsContent: null,
            matches: [
                { ...finalTeams, userOneScore: 62, userTwoScore: 28 },
                { ...thirdPlaceTeams, userOneScore: 41, userTwoScore: 48 }
            ]
        });

        await SeasonOpsModel.invalidateScoreCalculationByRound(3, 'playoff');

        await expect(getRoundResults(round)).resolves.toStrictEqual({
            cmsContent: null,
            matches: [
                { ...finalTeams, userOneScore: null, userTwoScore: null },
                { ...thirdPlaceTeams, userOneScore: null, userTwoScore: null }
            ]
        });
    });
});
