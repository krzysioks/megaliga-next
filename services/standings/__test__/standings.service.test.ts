import mongoose from 'mongoose';

import { DBClient } from '@/db/db-client';
import SchedulePlayoffModel from '@/db/models/games/schedule-playoff';
import LigueGroupsModel from '@/db/models/ligue-groups';
import SeasonOpsModel from '@/db/models/season-ops';
import StandingsModel from '@/db/models/standings';
import UserModel from '@/db/models/user';
import { getMegaligaStandings, getPlayoffBracket } from '@/services/standings';

jest.mock('next/cache', () => ({ cacheLife: jest.fn(), cacheTag: jest.fn() }));

async function seedTeams(names = ['Amber', 'Cobalt', 'Copper', 'Indigo']) {
    return UserModel.insertMany(
        names.map(name => {
            return {
                username: name.toLowerCase(),
                teamName: `${name} Speedway`,
                coachName: `${name} Coach`,
                logoUrl: `/media/logos/${name.toLowerCase()}.webp`,
                email: `${name.toLowerCase()}@example.com`,
                password: 'Password1!'
            };
        })
    );
}

async function seedPlayoffFinal() {
    const teams = await seedTeams();
    const [amber, cobalt] = teams;
    const season = await SeasonOpsModel.create({
        name: '2026',
        numberOfGroups: 2,
        isCurrentSeason: true,
        isScoreCalculatdedPlayoff: { 1: true, 2: true, 3: true, 4: true }
    });
    const matchup = {
        stage: 'final',
        userOneId: amber.id,
        userTwoId: cobalt.id,
        userOneSeed: 3,
        userTwoSeed: 1
    };
    const [secondLeg, firstLeg] = await SchedulePlayoffModel.insertMany([
        { ...matchup, roundNumber: 4, userOneScore: 61, userTwoScore: 45 },
        { ...matchup, roundNumber: 3, userOneScore: 43, userTwoScore: 59 }
    ]);
    return { teams, season, firstLeg, secondLeg };
}

async function clearFixtures() {
    await Promise.all([
        SchedulePlayoffModel.deleteMany(),
        SeasonOpsModel.deleteMany(),
        StandingsModel.deleteMany(),
        LigueGroupsModel.deleteMany(),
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

describe('getMegaligaStandings', () => {
    test('Should log an unexpected standings read failure and return no rows', async () => {
        const error = new Error('Temporary standings read failure');
        jest.spyOn(StandingsModel, 'getStandings').mockRejectedValueOnce(error);

        await expect(getMegaligaStandings()).resolves.toEqual([]);
        expect(console.error).toHaveBeenCalledWith(
            'Error fetching Megaliga standings:',
            error
        );
    });

    test('Should log a failed team lookup when standings are absent', async () => {
        const error = new Error('Temporary team read failure');
        jest.spyOn(UserModel, 'getAllUsers').mockRejectedValueOnce(error);

        await expect(getMegaligaStandings()).resolves.toEqual([]);
        expect(console.error).toHaveBeenCalledWith(
            'Error fetching Megaliga standings:',
            error
        );
    });

    test('Should return no rows when standings and teams are both absent', async () => {
        await expect(getMegaligaStandings()).resolves.toEqual([]);
        expect(console.error).not.toHaveBeenCalled();
    });

    test('Should list the twelve league teams in roster order with zero statistics before standings are saved', async () => {
        const [dolce, gabbana] = await LigueGroupsModel.insertMany([
            { groupName: 'dolce' },
            { groupName: 'gabbana' }
        ]);
        const teams = await seedTeams([
            'Zinc', 'Indigo', 'Copper', 'Amber', 'Cobalt', 'Silver',
            'Ivory', 'Scarlet', 'Teal', 'Jade', 'Violet', 'Gold'
        ]);
        await seedTeams(['Unassigned']);
        await UserModel.updateMany(
            { _id: { $in: teams.slice(0, 6).map(team => team._id) } },
            { groupName: dolce._id }
        );
        await UserModel.updateMany(
            { _id: { $in: teams.slice(6).map(team => team._id) } },
            { groupName: gabbana._id }
        );

        await expect(getMegaligaStandings()).resolves.toEqual(
            teams.map((team, index) => {
                return {
                    userId: team.id,
                    teamName: team.teamName,
                    place: index + 1,
                    played: 0,
                    wins: 0,
                    draw: 0,
                    defeat: 0,
                    balance: 0,
                    points: 0,
                    totalScore: 0
                };
            })
        );
        expect(console.error).not.toHaveBeenCalled();
    });

    test('Should return stored standings in place order, including a team with zero matches played', async () => {
        const [amber, cobalt] = await seedTeams();
        const activeStanding = {
            userId: amber.id,
            place: 1,
            played: 3,
            wins: 1,
            draw: 1,
            defeat: 1,
            balance: -4,
            totalScore: 159,
            points: 3
        };
        const unplayedStanding = {
            userId: cobalt.id,
            place: 2,
            played: 0,
            wins: 0,
            draw: 0,
            defeat: 0,
            balance: 0,
            totalScore: 0,
            points: 0
        };
        await StandingsModel.insertMany([unplayedStanding, activeStanding]);

        await expect(getMegaligaStandings()).resolves.toEqual([
            { ...activeStanding, teamName: 'Amber Speedway' },
            { ...unplayedStanding, teamName: 'Cobalt Speedway' }
        ]);
    });
});

describe('getPlayoffBracket', () => {
    test('Should keep the final and champion when the third-place read fails', async () => {
        await seedPlayoffFinal();
        const error = new Error('Temporary third-place read failure');
        const collection = SchedulePlayoffModel.collection;
        const find = collection.find.bind(collection);
        jest.spyOn(collection, 'find').mockImplementation((filter, options) => {
            if (filter?.stage === '3rdplace') {
                throw error;
            }

            return find(filter, options);
        });

        const bracket = await getPlayoffBracket();
        expect(bracket.final?.winner).toBe('teamTwo');
        expect(bracket.champion?.teamName).toBe('Cobalt Speedway');
        expect(bracket.thirdPlace).toBeNull();
        expect(console.error).toHaveBeenCalledWith(
            'Error fetching playoff standings stage 3rdplace:',
            error
        );
    });

    test('Should return an empty bracket when no matchups are scheduled', async () => {
        await expect(getPlayoffBracket()).resolves.toEqual({
            semifinals: [],
            final: null,
            thirdPlace: null,
            champion: null
        });
        expect(console.error).not.toHaveBeenCalled();
    });

    test('Should show each published game independently and clear the total when either round is withdrawn', async () => {
        const { season, firstLeg } = await seedPlayoffFinal();
        await season.updateOne({
            $set: {
                'isScoreCalculatdedPlayoff.3': false,
                'isScoreCalculatdedPlayoff.4': false
            }
        });

        const unpublished = await getPlayoffBracket();
        expect(unpublished.final).toEqual({
            id: firstLeg.id,
            teamOne: {
                teamName: 'Amber Speedway',
                logoUrl: '/media/logos/amber.webp',
                seed: 3,
                firstGameScore: null,
                secondGameScore: null,
                totalScore: null
            },
            teamTwo: {
                teamName: 'Cobalt Speedway',
                logoUrl: '/media/logos/cobalt.webp',
                seed: 1,
                firstGameScore: null,
                secondGameScore: null,
                totalScore: null
            },
            winner: null
        });
        expect(unpublished.champion).toBeNull();

        await SeasonOpsModel.setRoundScoreCalculationDate(
            season._id,
            3,
            'playoff'
        );
        const pending = await getPlayoffBracket();
        expect(pending.final).toMatchObject({
            teamOne: {
                firstGameScore: 43,
                secondGameScore: null,
                totalScore: null
            },
            teamTwo: {
                firstGameScore: 59,
                secondGameScore: null,
                totalScore: null
            },
            winner: null
        });
        expect(pending.champion).toBeNull();

        await SeasonOpsModel.setRoundScoreCalculationDate(
            season._id,
            4,
            'playoff'
        );
        const decided = await getPlayoffBracket();
        expect(decided.final).toMatchObject({
            teamOne: {
                firstGameScore: 43,
                secondGameScore: 61,
                totalScore: 104
            },
            teamTwo: {
                firstGameScore: 59,
                secondGameScore: 45,
                totalScore: 104
            },
            winner: 'teamTwo'
        });
        expect(decided.champion?.teamName).toBe('Cobalt Speedway');

        await SeasonOpsModel.invalidateScoreCalculationByRound(4, 'playoff');
        const withdrawn = await getPlayoffBracket();
        expect(withdrawn.final).toEqual(pending.final);
        expect(withdrawn.champion).toBeNull();

        await SeasonOpsModel.setRoundScoreCalculationDate(
            season._id,
            4,
            'playoff'
        );
        await SeasonOpsModel.invalidateScoreCalculationByRound(3, 'playoff');
        const secondGameOnly = await getPlayoffBracket();
        expect(secondGameOnly.final).toMatchObject({
            teamOne: {
                firstGameScore: null,
                secondGameScore: 61,
                totalScore: null
            },
            teamTwo: {
                firstGameScore: null,
                secondGameScore: 45,
                totalScore: null
            },
            winner: null
        });
        expect(secondGameOnly.champion).toBeNull();
    });

    test('Should keep a matchup undecided when a leg score is missing', async () => {
        const { secondLeg } = await seedPlayoffFinal();
        await secondLeg.updateOne({ $unset: { userTwoScore: 1 } });

        const bracket = await getPlayoffBracket();
        expect(bracket.final).toMatchObject({
            teamOne: {
                firstGameScore: 43,
                secondGameScore: 61,
                totalScore: null
            },
            teamTwo: {
                firstGameScore: 59,
                secondGameScore: null,
                totalScore: null
            },
            winner: null
        });
        expect(bracket.champion).toBeNull();
    });

    test('Should keep a matchup undecided when a leg score is zero and both aggregates would be nonzero', async () => {
        const { secondLeg } = await seedPlayoffFinal();
        await secondLeg.updateOne({ $set: { userOneScore: 0 } });

        const bracket = await getPlayoffBracket();
        expect(bracket.final).toMatchObject({
            teamOne: {
                firstGameScore: 43,
                secondGameScore: 0,
                totalScore: null
            },
            teamTwo: {
                firstGameScore: 59,
                secondGameScore: 45,
                totalScore: null
            },
            winner: null
        });
        expect(bracket.champion).toBeNull();
    });

    test.each([
        {
            one: 3,
            two: 1,
            winner: 'teamTwo',
            teamName: 'Cobalt Speedway',
            logoUrl: '/media/logos/cobalt.webp'
        },
        {
            one: 1,
            two: 3,
            winner: 'teamOne',
            teamName: 'Amber Speedway',
            logoUrl: '/media/logos/amber.webp'
        },
        {
            one: 2,
            two: 2,
            winner: 'teamOne',
            teamName: 'Amber Speedway',
            logoUrl: '/media/logos/amber.webp'
        }
    ])(
        'Should decide a tied final using first-leg seeds $one and $two while third place is unavailable',
        async fixture => {
            const { firstLeg } = await seedPlayoffFinal();
            await firstLeg.updateOne({
                $set: { userOneSeed: fixture.one, userTwoSeed: fixture.two }
            });

            const bracket = await getPlayoffBracket();
            expect(bracket.final).toMatchObject({
                id: firstLeg.id,
                teamOne: {
                    teamName: 'Amber Speedway',
                    seed: fixture.one,
                    firstGameScore: 43,
                    secondGameScore: 61,
                    totalScore: 104
                },
                teamTwo: {
                    teamName: 'Cobalt Speedway',
                    seed: fixture.two,
                    firstGameScore: 59,
                    secondGameScore: 45,
                    totalScore: 104
                },
                winner: fixture.winner
            });
            expect(bracket.champion).toEqual({
                teamName: fixture.teamName,
                logoUrl: fixture.logoUrl
            });
            expect(bracket.thirdPlace).toBeNull();
        }
    );

    test('Should name the finalist with the higher total even when the other team has the better seed', async () => {
        const { secondLeg } = await seedPlayoffFinal();
        await secondLeg.updateOne({ $set: { userOneScore: 65 } });

        const bracket = await getPlayoffBracket();
        expect(bracket.final).toMatchObject({
            teamOne: {
                seed: 3,
                firstGameScore: 43,
                secondGameScore: 65,
                totalScore: 108
            },
            teamTwo: {
                seed: 1,
                firstGameScore: 59,
                secondGameScore: 45,
                totalScore: 104
            },
            winner: 'teamOne'
        });
        expect(bracket.champion?.teamName).toBe('Amber Speedway');
    });

    test('Should sum both semifinal pairs in seed order and third place from its own two legs', async () => {
        const { teams } = await seedPlayoffFinal();
        const [amber, cobalt, copper, indigo] = teams;
        const firstPair = {
            stage: 'semifinal',
            userOneId: amber.id,
            userTwoId: indigo.id,
            userOneSeed: 1,
            userTwoSeed: 4
        };
        const secondPair = {
            stage: 'semifinal',
            userOneId: cobalt.id,
            userTwoId: copper.id,
            userOneSeed: 2,
            userTwoSeed: 3
        };
        const thirdPlace = {
            stage: '3rdplace',
            userOneId: indigo.id,
            userTwoId: cobalt.id,
            userOneSeed: 4,
            userTwoSeed: 2
        };
        await SchedulePlayoffModel.insertMany([
            {
                ...secondPair,
                roundNumber: 1,
                userOneScore: 60,
                userTwoScore: 45
            },
            {
                ...secondPair,
                roundNumber: 2,
                userOneScore: 42,
                userTwoScore: 60
            },
            {
                ...firstPair,
                roundNumber: 1,
                userOneScore: 51,
                userTwoScore: 54
            },
            {
                ...firstPair,
                roundNumber: 2,
                userOneScore: 64,
                userTwoScore: 46
            },
            {
                ...thirdPlace,
                roundNumber: 3,
                userOneScore: 56,
                userTwoScore: 48
            },
            {
                ...thirdPlace,
                roundNumber: 4,
                userOneScore: 54,
                userTwoScore: 49
            }
        ]);

        const bracket = await getPlayoffBracket();
        expect(bracket.semifinals).toMatchObject([
            {
                teamOne: {
                    teamName: 'Amber Speedway',
                    firstGameScore: 51,
                    secondGameScore: 64,
                    totalScore: 115
                },
                teamTwo: {
                    teamName: 'Indigo Speedway',
                    firstGameScore: 54,
                    secondGameScore: 46,
                    totalScore: 100
                },
                winner: 'teamOne'
            },
            {
                teamOne: {
                    teamName: 'Cobalt Speedway',
                    firstGameScore: 60,
                    secondGameScore: 42,
                    totalScore: 102
                },
                teamTwo: {
                    teamName: 'Copper Speedway',
                    firstGameScore: 45,
                    secondGameScore: 60,
                    totalScore: 105
                },
                winner: 'teamTwo'
            }
        ]);
        expect(bracket.thirdPlace).toMatchObject({
            teamOne: {
                teamName: 'Indigo Speedway',
                firstGameScore: 56,
                secondGameScore: 54,
                totalScore: 110
            },
            teamTwo: {
                teamName: 'Cobalt Speedway',
                firstGameScore: 48,
                secondGameScore: 49,
                totalScore: 97
            },
            winner: 'teamOne'
        });
    });
});
