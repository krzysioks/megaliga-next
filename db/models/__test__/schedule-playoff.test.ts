import mongoose from 'mongoose';

import { DBClient } from '@/db/db-client';
import SchedulePlayoffModel, {
    SchedulePlayoffByRoundDtoType,
    SchedulePlayoffByStageDtoType,
    SchedulePlayoffScheduleForHistoryReturnType,
    SchedulePlayoffStandingsForHistoryReturnType,
    SchedulePlayoffType
} from '@/db/models/games/schedule-playoff';
import { ScheduleStatus } from '@/db/models/schema.types';
import StandingsModel from '@/db/models/standings';
import UserModel, { UserType } from '@/db/models/user';

type SeededUser = UserType & { _id: mongoose.Types.ObjectId };

type PairSeed = {
    teamOneId: string;
    teamOneName: string;
    teamOneLogoUrl: string;
    teamTwoId: string;
    teamTwoName: string;
    teamTwoLogoUrl: string;
    teamOneSeed: number;
    teamTwoSeed: number;
};

let seededUsers: SeededUser[];

const createUserData = (index: number): UserType => ({
    username: `user-${index + 1}`,
    coachName: `Coach ${index + 1}`,
    email: `user-${index + 1}@example.com`,
    password: 'Password1!',
    teamName: `Team ${index + 1}`,
    logoUrl: `https://example.com/team-${index + 1}.png`,
    reachedPlayoff: false,
    isFirstRoundDraftOrderDraw: false,
    groupName: new mongoose.Types.ObjectId().toString(),
    bio: `User ${index + 1} bio`,
    cabinetTrophy: [],
    isAdmin: false
});

const createStageDocs = (
    stage: SchedulePlayoffType['stage'],
    pairs: PairSeed[],
    includeSecondGameOutcome: boolean
): SchedulePlayoffType[] =>
    // Playoff rounds are stage-based: semifinal 1/2, 3rdplace/final 3/4.
    pairs.flatMap((pair, index) => [
        {
            stage,
            roundNumber: stage === 'semifinal' ? 1 : 3,
            userOneId: pair.teamOneId,
            userTwoId: pair.teamTwoId,
            userOneSeed: pair.teamOneSeed,
            userTwoSeed: pair.teamTwoSeed,
            userOneScore: 42 + index,
            userTwoScore: 36 + index
        },
        {
            stage,
            roundNumber: stage === 'semifinal' ? 2 : 4,
            userOneId: pair.teamOneId,
            userTwoId: pair.teamTwoId,
            userOneSeed: pair.teamOneSeed,
            userTwoSeed: pair.teamTwoSeed,
            userOneScore: includeSecondGameOutcome ? 44 + index : undefined,
            userTwoScore: includeSecondGameOutcome ? 40 + index : undefined
        }
    ]);

const assertGroupedPair = (
    results: SchedulePlayoffByStageDtoType[],
    expectedPair: PairSeed,
    includeSecondGameOutcome: boolean
) => {
    const groupedMatchup = results.find(item => {
        return (
            item.matchupOne.teamOne.teamName === expectedPair.teamOneName &&
            item.matchupOne.teamTwo.teamName === expectedPair.teamTwoName
        );
    });

    expect(groupedMatchup).toBeDefined();

    expect(groupedMatchup?.matchupTwo.teamOne.teamName).toBe(
        expectedPair.teamOneName
    );
    expect(groupedMatchup?.matchupTwo.teamTwo.teamName).toBe(
        expectedPair.teamTwoName
    );

    expect(groupedMatchup?.matchupOne.teamOne.logoUrl).toBe(
        expectedPair.teamOneLogoUrl
    );
    expect(groupedMatchup?.matchupOne.teamTwo.logoUrl).toBe(
        expectedPair.teamTwoLogoUrl
    );
    expect(groupedMatchup?.matchupTwo.teamOne.logoUrl).toBe(
        expectedPair.teamOneLogoUrl
    );
    expect(groupedMatchup?.matchupTwo.teamTwo.logoUrl).toBe(
        expectedPair.teamTwoLogoUrl
    );

    expect(groupedMatchup?.matchupOne.teamOne.seed).toBe(
        expectedPair.teamOneSeed
    );
    expect(groupedMatchup?.matchupOne.teamTwo.seed).toBe(
        expectedPair.teamTwoSeed
    );
    expect(groupedMatchup?.matchupTwo.teamOne.seed).toBe(
        expectedPair.teamOneSeed
    );
    expect(groupedMatchup?.matchupTwo.teamTwo.seed).toBe(
        expectedPair.teamTwoSeed
    );

    expect(groupedMatchup?.matchupOne.teamOne.score).toBeDefined();
    expect(groupedMatchup?.matchupOne.teamTwo.score).toBeDefined();

    if (includeSecondGameOutcome) {
        expect(groupedMatchup?.matchupTwo.teamOne.score).toBeDefined();
        expect(groupedMatchup?.matchupTwo.teamTwo.score).toBeDefined();
    } else {
        expect(groupedMatchup?.matchupTwo.teamOne.score).toBeUndefined();
        expect(groupedMatchup?.matchupTwo.teamTwo.score).toBeUndefined();
    }
};

const getSemifinalPairs = (): PairSeed[] => [
    {
        teamOneId: seededUsers[0]._id.toString(),
        teamOneName: seededUsers[0].teamName,
        teamOneLogoUrl: seededUsers[0].logoUrl,
        teamTwoId: seededUsers[1]._id.toString(),
        teamTwoName: seededUsers[1].teamName,
        teamTwoLogoUrl: seededUsers[1].logoUrl,
        teamOneSeed: 1,
        teamTwoSeed: 4
    },
    {
        teamOneId: seededUsers[2]._id.toString(),
        teamOneName: seededUsers[2].teamName,
        teamOneLogoUrl: seededUsers[2].logoUrl,
        teamTwoId: seededUsers[3]._id.toString(),
        teamTwoName: seededUsers[3].teamName,
        teamTwoLogoUrl: seededUsers[3].logoUrl,
        teamOneSeed: 2,
        teamTwoSeed: 3
    }
];

const getThirdPlacePair = (): PairSeed[] => [
    {
        teamOneId: seededUsers[4]._id.toString(),
        teamOneName: seededUsers[4].teamName,
        teamOneLogoUrl: seededUsers[4].logoUrl,
        teamTwoId: seededUsers[5]._id.toString(),
        teamTwoName: seededUsers[5].teamName,
        teamTwoLogoUrl: seededUsers[5].logoUrl,
        teamOneSeed: 3,
        teamTwoSeed: 4
    }
];

const getFinalPair = (): PairSeed[] => [
    {
        teamOneId: seededUsers[6]._id.toString(),
        teamOneName: seededUsers[6].teamName,
        teamOneLogoUrl: seededUsers[6].logoUrl,
        teamTwoId: seededUsers[7]._id.toString(),
        teamTwoName: seededUsers[7].teamName,
        teamTwoLogoUrl: seededUsers[7].logoUrl,
        teamOneSeed: 1,
        teamTwoSeed: 2
    }
];

beforeAll(async () => {
    jest.spyOn(console, 'error').mockImplementation(() => {});

    const dbClient = new DBClient();
    await dbClient.connect();
});

beforeEach(async () => {
    await SchedulePlayoffModel.deleteMany();
    await UserModel.deleteMany();

    seededUsers = (
        await UserModel.create(
            Array.from({ length: 8 }, (_, index) => createUserData(index))
        )
    ).map(user => user.toObject()) as SeededUser[];
});

afterAll(async () => {
    await SchedulePlayoffModel.deleteMany();
    await UserModel.deleteMany();
    await mongoose.disconnect();
});

describe('Test SchedulePlayoffModel methods and static functions', () => {
    const getExpectedRoundGames = (
        allPlayoffGames: SchedulePlayoffType[],
        roundNumber: number
    ) => allPlayoffGames.filter(game => game.roundNumber === roundNumber);

    const findSeededUser = (userId: string) =>
        seededUsers.find(user => user._id?.toString() === userId);

    const findFetchedRoundGame = (
        fetchedGames: SchedulePlayoffByRoundDtoType[],
        expectedGame: SchedulePlayoffType
    ) =>
        fetchedGames.find(game => {
            const expectedUserOne = findSeededUser(
                expectedGame.userOneId ?? ''
            );
            const expectedUserTwo = findSeededUser(
                expectedGame.userTwoId ?? ''
            );

            return (
                game.stage === expectedGame.stage &&
                game.userOne.teamName === expectedUserOne?.teamName &&
                game.userOne.logoUrl === expectedUserOne?.logoUrl &&
                game.userTwo.teamName === expectedUserTwo?.teamName &&
                game.userTwo.logoUrl === expectedUserTwo?.logoUrl
            );
        });

    const assertFetchedRoundGame = (
        fetchedGame: SchedulePlayoffByRoundDtoType | undefined,
        expectedGame: SchedulePlayoffType
    ) => {
        expect(fetchedGame).toBeDefined();

        const expectedUserOne = findSeededUser(expectedGame.userOneId ?? '');
        const expectedUserTwo = findSeededUser(expectedGame.userTwoId ?? '');

        expect(expectedUserOne).toBeDefined();
        expect(expectedUserTwo).toBeDefined();

        expect(fetchedGame?.roundNumber).toBe(expectedGame.roundNumber);
        expect(fetchedGame?.stage).toBe(expectedGame.stage);
        expect(fetchedGame?.userOne.teamName).toBe(expectedUserOne?.teamName);
        expect(fetchedGame?.userOne.logoUrl).toBe(expectedUserOne?.logoUrl);
        expect(fetchedGame?.userTwo.teamName).toBe(expectedUserTwo?.teamName);
        expect(fetchedGame?.userTwo.logoUrl).toBe(expectedUserTwo?.logoUrl);
        expect(fetchedGame?.userOneScore).toBe(expectedGame.userOneScore);
        expect(fetchedGame?.userTwoScore).toBe(expectedGame.userTwoScore);
    };

    describe('getScheduleByRound', () => {
        test('Should return list of playoff games for round 1', async () => {
            const semifinalPairs = getSemifinalPairs();
            const thirdPlacePair = getThirdPlacePair();
            const finalPair = getFinalPair();

            const allPlayoffGames = [
                ...createStageDocs('semifinal', semifinalPairs, true),
                ...createStageDocs('3rdplace', thirdPlacePair, true),
                ...createStageDocs('final', finalPair, true)
            ];

            await SchedulePlayoffModel.create(allPlayoffGames);

            const roundOneGames: SchedulePlayoffByRoundDtoType[] =
                await SchedulePlayoffModel.getScheduleByRound(1);
            const expectedRoundOneGames = getExpectedRoundGames(
                allPlayoffGames,
                1
            );

            expect(roundOneGames).toHaveLength(2);

            expectedRoundOneGames.forEach(expectedGame => {
                const game = findFetchedRoundGame(roundOneGames, expectedGame);
                assertFetchedRoundGame(game, expectedGame);
            });
        });

        test('Should return list of playoff games for round 2', async () => {
            const semifinalPairs = getSemifinalPairs();
            const thirdPlacePair = getThirdPlacePair();
            const finalPair = getFinalPair();

            const allPlayoffGames = [
                ...createStageDocs('semifinal', semifinalPairs, true),
                ...createStageDocs('3rdplace', thirdPlacePair, true),
                ...createStageDocs('final', finalPair, true)
            ];

            await SchedulePlayoffModel.create(allPlayoffGames);

            const roundTwoGames: SchedulePlayoffByRoundDtoType[] =
                await SchedulePlayoffModel.getScheduleByRound(2);
            const expectedRoundTwoGames = getExpectedRoundGames(
                allPlayoffGames,
                2
            );

            expect(roundTwoGames).toHaveLength(2);

            expectedRoundTwoGames.forEach(expectedGame => {
                const game = findFetchedRoundGame(roundTwoGames, expectedGame);
                assertFetchedRoundGame(game, expectedGame);
            });
        });

        test('Should throw error if no playoff games found for given round', async () => {
            await expect(
                SchedulePlayoffModel.getScheduleByRound(1)
            ).rejects.toThrow(
                "Schedules playoff for given roundNumber: 1 don't exist: "
            );
        });
    }); // getScheduleByRound

    describe('getScheduleByStage', () => {
        test('It should return outcome of 1st game in semifinal stage with properly grouped teams (we expect 2 matchups)', async () => {
            const semifinalPairs = getSemifinalPairs();
            await SchedulePlayoffModel.create(
                createStageDocs('semifinal', semifinalPairs, false)
            );

            const results =
                await SchedulePlayoffModel.getScheduleByStage('semifinal');

            expect(results).toHaveLength(2);
            semifinalPairs.forEach(pair => {
                assertGroupedPair(results, pair, false);
            });
        });

        test('It should return outcome of 1st and 2nd game in semifinal stage with properly grouped teams (we expect 2 matchups)', async () => {
            const semifinalPairs = getSemifinalPairs();
            await SchedulePlayoffModel.create(
                createStageDocs('semifinal', semifinalPairs, true)
            );

            const results =
                await SchedulePlayoffModel.getScheduleByStage('semifinal');

            expect(results).toHaveLength(2);
            semifinalPairs.forEach(pair => {
                assertGroupedPair(results, pair, true);
            });
        });

        test('It should return outcome of 1st game in 3rdplace stage with properly grouped teams (we expect 1 matchup)', async () => {
            const thirdPlacePair = getThirdPlacePair();
            await SchedulePlayoffModel.create(
                createStageDocs('3rdplace', thirdPlacePair, false)
            );

            const results =
                await SchedulePlayoffModel.getScheduleByStage('3rdplace');

            expect(results).toHaveLength(1);
            assertGroupedPair(results, thirdPlacePair[0], false);
        });

        test('It should return outcome of 1st and 2nd game in 3rdplace stage with properly grouped teams (we expect 1 matchup)', async () => {
            const thirdPlacePair = getThirdPlacePair();
            await SchedulePlayoffModel.create(
                createStageDocs('3rdplace', thirdPlacePair, true)
            );

            const results =
                await SchedulePlayoffModel.getScheduleByStage('3rdplace');

            expect(results).toHaveLength(1);
            assertGroupedPair(results, thirdPlacePair[0], true);
        });

        test('It should return outcome of 1st game in final stage with properly grouped teams (we expect 1 matchup)', async () => {
            const finalPair = getFinalPair();
            await SchedulePlayoffModel.create(
                createStageDocs('final', finalPair, false)
            );

            const results =
                await SchedulePlayoffModel.getScheduleByStage('final');

            expect(results).toHaveLength(1);
            assertGroupedPair(results, finalPair[0], false);
        });

        test('It should return outcome of 1st and 2nd game in final stage with properly grouped teams (we expect 1 matchup)', async () => {
            const finalPair = getFinalPair();
            await SchedulePlayoffModel.create(
                createStageDocs('final', finalPair, true)
            );

            const results =
                await SchedulePlayoffModel.getScheduleByStage('final');

            expect(results).toHaveLength(1);
            assertGroupedPair(results, finalPair[0], true);
        });
    }); // getScheduleByStage

    describe('getStandingsForHistory', () => {
        test('Should return final standings 1-4 with teamName and coachName based on total score across both legs', async () => {
            const finalPair = getFinalPair();
            const thirdPlacePair = getThirdPlacePair();

            await SchedulePlayoffModel.create([
                ...createStageDocs('final', finalPair, true),
                ...createStageDocs('3rdplace', thirdPlacePair, true)
            ]);

            const standings: SchedulePlayoffStandingsForHistoryReturnType[] =
                await SchedulePlayoffModel.getStandingsForHistory();

            expect(standings).toHaveLength(4);

            const finalWinner = findSeededUser(finalPair[0].teamOneId);
            const finalRunnerUp = findSeededUser(finalPair[0].teamTwoId);
            const thirdPlaceWinner = findSeededUser(
                thirdPlacePair[0].teamOneId
            );
            const fourthPlace = findSeededUser(thirdPlacePair[0].teamTwoId);

            expect(standings).toEqual([
                {
                    place: 1,
                    teamName: finalWinner?.teamName,
                    coachName: finalWinner?.coachName
                },
                {
                    place: 2,
                    teamName: finalRunnerUp?.teamName,
                    coachName: finalRunnerUp?.coachName
                },
                {
                    place: 3,
                    teamName: thirdPlaceWinner?.teamName,
                    coachName: thirdPlaceWinner?.coachName
                },
                {
                    place: 4,
                    teamName: fourthPlace?.teamName,
                    coachName: fourthPlace?.coachName
                }
            ]);
        });

        test('Should throw error if final stage documents are missing', async () => {
            const thirdPlacePair = getThirdPlacePair();

            await SchedulePlayoffModel.create(
                createStageDocs('3rdplace', thirdPlacePair, true)
            );

            await expect(
                SchedulePlayoffModel.getStandingsForHistory()
            ).rejects.toThrow(
                'Final standings not found: missing final or 3rdplace schedule data'
            );
        });

        test('Should throw error if 3rdplace stage documents are missing', async () => {
            const finalPair = getFinalPair();

            await SchedulePlayoffModel.create(
                createStageDocs('final', finalPair, true)
            );

            await expect(
                SchedulePlayoffModel.getStandingsForHistory()
            ).rejects.toThrow(
                'Final standings not found: missing final or 3rdplace schedule data'
            );
        });
    }); // getStandingsForHistory

    describe('getScheduleForHistory', () => {
        test('Should return all playoff games with teamName, coachName, scores and stage set to playoff', async () => {
            const semifinalPairs = [getFinalPair()[0], getThirdPlacePair()[0]];
            const finalPair = getFinalPair();
            const thirdPlacePair = getThirdPlacePair();

            const seededDocs = [
                ...createStageDocs('semifinal', semifinalPairs, true),
                ...createStageDocs('final', finalPair, true),
                ...createStageDocs('3rdplace', thirdPlacePair, true)
            ];

            const createdDocs = await SchedulePlayoffModel.create(seededDocs);

            const historySchedules: SchedulePlayoffScheduleForHistoryReturnType[] =
                await SchedulePlayoffModel.getScheduleForHistory();

            expect(historySchedules).toHaveLength(seededDocs.length);

            seededDocs.forEach((expectedGame, index) => {
                const expectedUserOne = findSeededUser(
                    expectedGame.userOneId ?? ''
                );
                const expectedUserTwo = findSeededUser(
                    expectedGame.userTwoId ?? ''
                );

                const historySchedule = historySchedules.find(
                    schedule =>
                        schedule.userOne.teamName ===
                            expectedUserOne?.teamName &&
                        schedule.userTwo.teamName ===
                            expectedUserTwo?.teamName &&
                        schedule.roundNumber === expectedGame.roundNumber
                );

                expect(historySchedule).toBeDefined();
                expect(historySchedule?.id.toString()).toBe(
                    createdDocs[index]._id.toString()
                );
                expect(historySchedule?.userOne.coachName).toBe(
                    expectedUserOne?.coachName
                );
                expect(historySchedule?.userTwo.coachName).toBe(
                    expectedUserTwo?.coachName
                );
                expect(historySchedule?.userOneScore).toBe(
                    expectedGame.userOneScore
                );
                expect(historySchedule?.userTwoScore).toBe(
                    expectedGame.userTwoScore
                );
                expect(historySchedule?.stage).toBe('playoff');
            });
        });

        test('Should throw error when there is no schedule playoff data', async () => {
            await expect(
                SchedulePlayoffModel.getScheduleForHistory()
            ).rejects.toThrow('Schedule not found');
        });
    }); // getScheduleForHistory

    describe('deleteAll', () => {
        test('Should remove all documents from the collection', async () => {
            await SchedulePlayoffModel.create({
                userOneId: seededUsers[0]._id.toString(),
                userTwoId: seededUsers[1]._id.toString(),
                roundNumber: 1,
                userOneSeed: 1,
                userTwoSeed: 4,
                stage: 'semifinal'
            });

            await SchedulePlayoffModel.deleteAll();

            const remainingDocuments = await SchedulePlayoffModel.find().exec();

            expect(remainingDocuments).toHaveLength(0);
        });
    });

    describe('getPlayoffScheduleStatus', () => {
        test('Should return ReadyForGeneration when no semifinal documents exist', async () => {
            const status =
                await SchedulePlayoffModel.getPlayoffScheduleStatus();

            expect(status).toBe(ScheduleStatus.ReadyForGeneration);
        });

        test('Should return Generated when semifinal documents exist', async () => {
            await SchedulePlayoffModel.create({
                userOneId: seededUsers[0]._id.toString(),
                userTwoId: seededUsers[1]._id.toString(),
                roundNumber: 1,
                userOneSeed: 1,
                userTwoSeed: 4,
                stage: 'semifinal'
            });

            const status =
                await SchedulePlayoffModel.getPlayoffScheduleStatus();

            expect(status).toBe(ScheduleStatus.Generated);
        });
    });

    describe('getPlayoffScheduleFinalAnd3rdPlaceStatus', () => {
        test('Should return NotReadyForGeneration when no semifinal documents exist', async () => {
            const status =
                await SchedulePlayoffModel.getPlayoffScheduleFinalAnd3rdPlaceStatus();

            expect(status).toBe(ScheduleStatus.NotReadyForGeneration);
        });

        test('Should return NotReadyForGeneration when semifinal scores are not fully filled in', async () => {
            await SchedulePlayoffModel.create([
                {
                    stage: 'semifinal',
                    roundNumber: 1,
                    userOneId: seededUsers[0]._id.toString(),
                    userTwoId: seededUsers[1]._id.toString(),
                    userOneSeed: 1,
                    userTwoSeed: 4,
                    userOneScore: 45,
                    userTwoScore: 40
                },
                {
                    stage: 'semifinal',
                    roundNumber: 2,
                    userOneId: seededUsers[0]._id.toString(),
                    userTwoId: seededUsers[1]._id.toString(),
                    userOneSeed: 1,
                    userTwoSeed: 4
                },
                {
                    stage: 'semifinal',
                    roundNumber: 1,
                    userOneId: seededUsers[2]._id.toString(),
                    userTwoId: seededUsers[3]._id.toString(),
                    userOneSeed: 2,
                    userTwoSeed: 3,
                    userOneScore: 35,
                    userTwoScore: 40
                },
                {
                    stage: 'semifinal',
                    roundNumber: 2,
                    userOneId: seededUsers[2]._id.toString(),
                    userTwoId: seededUsers[3]._id.toString(),
                    userOneSeed: 2,
                    userTwoSeed: 3,
                    userOneScore: 35,
                    userTwoScore: 45
                }
            ]);

            const status =
                await SchedulePlayoffModel.getPlayoffScheduleFinalAnd3rdPlaceStatus();

            expect(status).toBe(ScheduleStatus.NotReadyForGeneration);
        });

        test('Should return ReadyForGeneration when semifinal schedule is fully completed', async () => {
            await SchedulePlayoffModel.create([
                {
                    stage: 'semifinal',
                    roundNumber: 1,
                    userOneId: seededUsers[0]._id.toString(),
                    userTwoId: seededUsers[1]._id.toString(),
                    userOneSeed: 1,
                    userTwoSeed: 4,
                    userOneScore: 45,
                    userTwoScore: 40
                },
                {
                    stage: 'semifinal',
                    roundNumber: 2,
                    userOneId: seededUsers[0]._id.toString(),
                    userTwoId: seededUsers[1]._id.toString(),
                    userOneSeed: 1,
                    userTwoSeed: 4,
                    userOneScore: 45,
                    userTwoScore: 40
                },
                {
                    stage: 'semifinal',
                    roundNumber: 1,
                    userOneId: seededUsers[2]._id.toString(),
                    userTwoId: seededUsers[3]._id.toString(),
                    userOneSeed: 2,
                    userTwoSeed: 3,
                    userOneScore: 35,
                    userTwoScore: 40
                },
                {
                    stage: 'semifinal',
                    roundNumber: 2,
                    userOneId: seededUsers[2]._id.toString(),
                    userTwoId: seededUsers[3]._id.toString(),
                    userOneSeed: 2,
                    userTwoSeed: 3,
                    userOneScore: 35,
                    userTwoScore: 45
                }
            ]);

            const status =
                await SchedulePlayoffModel.getPlayoffScheduleFinalAnd3rdPlaceStatus();

            expect(status).toBe(ScheduleStatus.ReadyForGeneration);
        });

        test('Should return Generated when final and 3rdplace documents already exist', async () => {
            await SchedulePlayoffModel.create({
                stage: 'final',
                roundNumber: 3,
                userOneId: seededUsers[0]._id.toString(),
                userTwoId: seededUsers[3]._id.toString(),
                userOneSeed: 1,
                userTwoSeed: 3
            });

            const status =
                await SchedulePlayoffModel.getPlayoffScheduleFinalAnd3rdPlaceStatus();

            expect(status).toBe(ScheduleStatus.Generated);
        });
    });

    describe('generateSemifinalPlayoffSchedule', () => {
        beforeEach(async () => {
            await StandingsModel.deleteMany();

            await StandingsModel.create(
                seededUsers.map((user, index) => ({
                    place: index + 1,
                    userId: user._id.toString(),
                    played: 22,
                    wins: 12 - index,
                    draw: index % 3,
                    defeat: 10 + index,
                    balance: 120 - index,
                    totalScore: 820 - index,
                    points: 36 - index
                }))
            );
        });

        afterEach(async () => {
            await StandingsModel.deleteMany();
        });

        test('Should generate 4 semifinal documents seeded from standings places 1-4', async () => {
            await SchedulePlayoffModel.generateSemifinalPlayoffSchedule();

            const documents = await SchedulePlayoffModel.find({
                stage: 'semifinal'
            })
                .sort({ roundNumber: 1, userOneSeed: 1 })
                .exec();

            expect(documents).toHaveLength(4);

            const pairOneGames = documents.filter(
                document => document.userOneSeed === 1
            );
            const pairTwoGames = documents.filter(
                document => document.userOneSeed === 2
            );

            expect(pairOneGames).toHaveLength(2);
            expect(pairTwoGames).toHaveLength(2);

            pairOneGames.forEach(document => {
                expect(document.userOneId?.toString()).toBe(
                    seededUsers[0]._id.toString()
                );
                expect(document.userTwoId?.toString()).toBe(
                    seededUsers[3]._id.toString()
                );
                expect(document.userTwoSeed).toBe(4);
            });

            pairTwoGames.forEach(document => {
                expect(document.userOneId?.toString()).toBe(
                    seededUsers[1]._id.toString()
                );
                expect(document.userTwoId?.toString()).toBe(
                    seededUsers[2]._id.toString()
                );
                expect(document.userTwoSeed).toBe(3);
            });

            expect(
                pairOneGames.map(document => document.roundNumber).sort()
            ).toEqual([1, 2]);
            expect(
                pairTwoGames.map(document => document.roundNumber).sort()
            ).toEqual([1, 2]);
        });

        test('should set user.reachedPlayoff  = 1 for teams, that have advanced to playoff and 0 for the remaining ones', async () => {
            await SchedulePlayoffModel.generateSemifinalPlayoffSchedule();

            const updatedUsers = await UserModel.find({
                _id: { $in: seededUsers.map(user => user._id) }
            }).exec();

            seededUsers.slice(0, 4).forEach(seededUser => {
                const updatedUser = updatedUsers.find(
                    user => user._id.toString() === seededUser._id.toString()
                );
                expect(updatedUser?.reachedPlayoff).toBe(true);
            });

            seededUsers.slice(4).forEach(seededUser => {
                const updatedUser = updatedUsers.find(
                    user => user._id.toString() === seededUser._id.toString()
                );
                expect(updatedUser?.reachedPlayoff).toBe(false);
            });
        });

        test('Should throw error if semifinal schedule has already been generated', async () => {
            await SchedulePlayoffModel.generateSemifinalPlayoffSchedule();

            await expect(
                SchedulePlayoffModel.generateSemifinalPlayoffSchedule()
            ).rejects.toThrow(
                'Semifinal playoff schedule has already been generated'
            );
        });

        test('Should throw error if fewer than 4 standings entries exist', async () => {
            await StandingsModel.deleteMany();
            await StandingsModel.create({
                place: 1,
                userId: seededUsers[0]._id.toString(),
                played: 22,
                wins: 12,
                draw: 0,
                defeat: 10,
                balance: 120,
                totalScore: 820,
                points: 36
            });

            await expect(
                SchedulePlayoffModel.generateSemifinalPlayoffSchedule()
            ).rejects.toThrow(
                'At least 4 standings entries are required to generate semifinal playoff schedule'
            );
        });
    });

    describe('generateFinalAnd3rdPlacePlayoffSchedule', () => {
        const seedSemifinalDocs = async () => {
            await SchedulePlayoffModel.create([
                {
                    stage: 'semifinal',
                    roundNumber: 1,
                    userOneId: seededUsers[0]._id.toString(),
                    userTwoId: seededUsers[1]._id.toString(),
                    userOneSeed: 1,
                    userTwoSeed: 4,
                    userOneScore: 45,
                    userTwoScore: 40
                },
                {
                    stage: 'semifinal',
                    roundNumber: 2,
                    userOneId: seededUsers[0]._id.toString(),
                    userTwoId: seededUsers[1]._id.toString(),
                    userOneSeed: 1,
                    userTwoSeed: 4,
                    userOneScore: 45,
                    userTwoScore: 40
                },
                {
                    stage: 'semifinal',
                    roundNumber: 1,
                    userOneId: seededUsers[2]._id.toString(),
                    userTwoId: seededUsers[3]._id.toString(),
                    userOneSeed: 2,
                    userTwoSeed: 3,
                    userOneScore: 35,
                    userTwoScore: 40
                },
                {
                    stage: 'semifinal',
                    roundNumber: 2,
                    userOneId: seededUsers[2]._id.toString(),
                    userTwoId: seededUsers[3]._id.toString(),
                    userOneSeed: 2,
                    userTwoSeed: 3,
                    userOneScore: 35,
                    userTwoScore: 45
                }
            ]);
        };

        test('Should generate final and 3rdplace matchups based on total semifinal scores', async () => {
            await seedSemifinalDocs();

            await SchedulePlayoffModel.generateFinalAnd3rdPlacePlayoffSchedule();

            const finalDocuments = await SchedulePlayoffModel.find({
                stage: 'final'
            })
                .sort({ roundNumber: 1 })
                .exec();
            const thirdPlaceDocuments = await SchedulePlayoffModel.find({
                stage: '3rdplace'
            })
                .sort({ roundNumber: 1 })
                .exec();

            expect(finalDocuments).toHaveLength(2);
            expect(thirdPlaceDocuments).toHaveLength(2);

            finalDocuments.forEach(document => {
                expect(document.userOneId?.toString()).toBe(
                    seededUsers[0]._id.toString()
                );
                expect(document.userTwoId?.toString()).toBe(
                    seededUsers[3]._id.toString()
                );
                expect(document.userOneSeed).toBe(1);
                expect(document.userTwoSeed).toBe(3);
            });
            expect(
                finalDocuments.map(document => document.roundNumber)
            ).toEqual([3, 4]);

            thirdPlaceDocuments.forEach(document => {
                expect(document.userOneId?.toString()).toBe(
                    seededUsers[2]._id.toString()
                );
                expect(document.userTwoId?.toString()).toBe(
                    seededUsers[1]._id.toString()
                );
                expect(document.userOneSeed).toBe(2);
                expect(document.userTwoSeed).toBe(4);
            });
            expect(
                thirdPlaceDocuments.map(document => document.roundNumber)
            ).toEqual([3, 4]);
        });

        test('Should throw error if final and 3rdplace schedule has already been generated', async () => {
            await seedSemifinalDocs();

            await SchedulePlayoffModel.generateFinalAnd3rdPlacePlayoffSchedule();

            await expect(
                SchedulePlayoffModel.generateFinalAnd3rdPlacePlayoffSchedule()
            ).rejects.toThrow(
                'Final and 3rdplace playoff schedule has already been generated'
            );
        });

        test('Should throw error if semifinal schedule does not exist', async () => {
            await expect(
                SchedulePlayoffModel.generateFinalAnd3rdPlacePlayoffSchedule()
            ).rejects.toThrow('Semifinal playoff schedule not found');
        });

        test('Should throw error if a semifinal round is missing', async () => {
            await SchedulePlayoffModel.create([
                {
                    stage: 'semifinal',
                    roundNumber: 1,
                    userOneId: seededUsers[0]._id.toString(),
                    userTwoId: seededUsers[1]._id.toString(),
                    userOneSeed: 1,
                    userTwoSeed: 4,
                    userOneScore: 45,
                    userTwoScore: 40
                },
                {
                    stage: 'semifinal',
                    roundNumber: 1,
                    userOneId: seededUsers[2]._id.toString(),
                    userTwoId: seededUsers[3]._id.toString(),
                    userOneSeed: 2,
                    userTwoSeed: 3,
                    userOneScore: 35,
                    userTwoScore: 40
                }
            ]);

            await expect(
                SchedulePlayoffModel.generateFinalAnd3rdPlacePlayoffSchedule()
            ).rejects.toThrow('Semifinal playoff schedule not found');
        });

        test('Should throw error if semifinal scores are not fully filled in', async () => {
            await SchedulePlayoffModel.create([
                {
                    stage: 'semifinal',
                    roundNumber: 1,
                    userOneId: seededUsers[0]._id.toString(),
                    userTwoId: seededUsers[1]._id.toString(),
                    userOneSeed: 1,
                    userTwoSeed: 4,
                    userOneScore: 45,
                    userTwoScore: 40
                },
                {
                    stage: 'semifinal',
                    roundNumber: 2,
                    userOneId: seededUsers[0]._id.toString(),
                    userTwoId: seededUsers[1]._id.toString(),
                    userOneSeed: 1,
                    userTwoSeed: 4
                },
                {
                    stage: 'semifinal',
                    roundNumber: 1,
                    userOneId: seededUsers[2]._id.toString(),
                    userTwoId: seededUsers[3]._id.toString(),
                    userOneSeed: 2,
                    userTwoSeed: 3,
                    userOneScore: 35,
                    userTwoScore: 40
                },
                {
                    stage: 'semifinal',
                    roundNumber: 2,
                    userOneId: seededUsers[2]._id.toString(),
                    userTwoId: seededUsers[3]._id.toString(),
                    userOneSeed: 2,
                    userTwoSeed: 3,
                    userOneScore: 35,
                    userTwoScore: 45
                }
            ]);

            await expect(
                SchedulePlayoffModel.generateFinalAnd3rdPlacePlayoffSchedule()
            ).rejects.toThrow(
                'Semifinal playoff schedule scores are not fully filled in'
            );
        });

        test('Should throw error if 3rdplace schedule already exists without final', async () => {
            await seedSemifinalDocs();

            await SchedulePlayoffModel.create({
                stage: '3rdplace',
                roundNumber: 3,
                userOneId: seededUsers[2]._id.toString(),
                userTwoId: seededUsers[1]._id.toString(),
                userOneSeed: 2,
                userTwoSeed: 4
            });

            await expect(
                SchedulePlayoffModel.generateFinalAnd3rdPlacePlayoffSchedule()
            ).rejects.toThrow(
                'Final and 3rdplace playoff schedule has already been generated'
            );
        });
    });

    describe('getScheduleIdByUserAndRoundNumber', () => {
        test('Should throw error if roundNumber not in range 1 - 4', async () => {
            await expect(
                SchedulePlayoffModel.getScheduleIdByUserAndRoundNumber(
                    seededUsers[0]._id.toString(),
                    5
                )
            ).rejects.toThrow(
                'Invalid roundNumber: 5. Must be between 1 and 4'
            );
        });

        test('Should throw error if userId does not exist in user collection', async () => {
            const invalidUserId = new mongoose.Types.ObjectId().toString();

            await expect(
                SchedulePlayoffModel.getScheduleIdByUserAndRoundNumber(
                    invalidUserId,
                    1
                )
            ).rejects.toThrow(`Invalid userId: ${invalidUserId}`);
        });

        test('Should return schedule id, userOneId and userTwoId for given userId and roundNumber when schedule exists', async () => {
            const document = await SchedulePlayoffModel.create({
                stage: 'semifinal',
                roundNumber: 1,
                userOneId: seededUsers[0]._id.toString(),
                userTwoId: seededUsers[1]._id.toString(),
                userOneSeed: 1,
                userTwoSeed: 4
            });

            const result =
                await SchedulePlayoffModel.getScheduleIdByUserAndRoundNumber(
                    seededUsers[1]._id.toString(),
                    1
                );

            expect(result?.scheduleId).toBe(document._id.toString());
            expect(result?.userOneId).toBe(seededUsers[0]._id.toString());
            expect(result?.userTwoId).toBe(seededUsers[1]._id.toString());
        });

        test('Should return null when schedule does not exist for given userId and roundNumber', async () => {
            const result =
                await SchedulePlayoffModel.getScheduleIdByUserAndRoundNumber(
                    seededUsers[0]._id.toString(),
                    2
                );

            expect(result).toBeNull();
        });
    });
});
