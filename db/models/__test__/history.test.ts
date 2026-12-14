import mongoose from 'mongoose';

import { DBClient } from '@/db/db-client';
import SchedulePlayoffModel from '@/db/models/games/schedule-playoff';
import HistoryModel, {
    HistoryBySeasonReturnType
} from '@/db/models/history/history';
import HistoryGrandPrixStandingsModel, {
    HistoryGrandPrixStandingsType
} from '@/db/models/history/history-grand-prix-standings';
import HistoryPlayInStandingsModel, {
    HistoryPlayinStandingsType
} from '@/db/models/history/history-playin-standings';
import HistoryPlayoffStandingsModel, {
    HistoryPlayoffStandingsType
} from '@/db/models/history/history-playoff-standings';
import HistoryRegularSeasonStandingsModel, {
    HistoryRegularSeasonStandingsType
} from '@/db/models/history/history-regular-season-standings';
import HistoryTeamModel, {
    HistoryTeamType
} from '@/db/models/history/history-team';
import LigueGroupsModel from '@/db/models/ligue-groups';
import SeasonOpsModel, { SeasonOpsType } from '@/db/models/season-ops';
import StandingsModel from '@/db/models/standings';
import UserModel, { UserType } from '@/db/models/user';

beforeAll(async () => {
    jest.spyOn(console, 'error').mockImplementation(() => {});
    const dbClient = new DBClient();
    await dbClient.connect();
});

beforeEach(async () => {
    await HistoryModel.deleteMany();
    await HistoryRegularSeasonStandingsModel.deleteMany();
    await HistoryPlayoffStandingsModel.deleteMany();
    await HistoryPlayInStandingsModel.deleteMany();
    await HistoryGrandPrixStandingsModel.deleteMany();
    await HistoryTeamModel.deleteMany();
    await SeasonOpsModel.deleteMany();
    await StandingsModel.deleteMany();
    await SchedulePlayoffModel.deleteMany();
    await UserModel.deleteMany();
    await LigueGroupsModel.deleteMany();
});

afterAll(async () => {
    await HistoryModel.deleteMany();
    await HistoryRegularSeasonStandingsModel.deleteMany();
    await HistoryPlayoffStandingsModel.deleteMany();
    await HistoryPlayInStandingsModel.deleteMany();
    await HistoryGrandPrixStandingsModel.deleteMany();
    await HistoryTeamModel.deleteMany();
    await SeasonOpsModel.deleteMany();
    await StandingsModel.deleteMany();
    await SchedulePlayoffModel.deleteMany();
    await UserModel.deleteMany();
    await LigueGroupsModel.deleteMany();
    await mongoose.disconnect();
});

describe('Test HistoryModel methods and static functions', () => {
    const createSeasonData = (
        name: string,
        overrides: Partial<SeasonOpsType> = {}
    ): SeasonOpsType => ({
        name,
        isCurrentSeason: false,
        numberOfGroups: 2,
        showGroupNames: false,
        isScoreCalculatded: {
            1: false,
            2: false,
            3: false,
            4: false,
            5: false,
            6: false,
            7: false,
            8: false,
            9: false,
            10: false,
            11: false,
            12: false,
            13: false,
            14: false
        },
        isScoreCalculatdedPlayoff: {
            1: false,
            2: false,
            3: false,
            4: false
        },
        ...overrides
    });

    const createHistoryTeamData = (
        historyId: string,
        overrides: Partial<HistoryTeamType> = {}
    ): HistoryTeamType => ({
        historyId,
        name: 'Default Team',
        coachName: 'Default Coach',
        logoUrl: 'https://example.com/default-team.png',
        ...overrides
    });
    describe('getHistoryBySeasonId', () => {
        test('should fetch history by season id with all segments populated and mapped to DTO', async () => {
            const season = await SeasonOpsModel.create(
                createSeasonData('2024')
            );

            const historyDoc = await HistoryModel.create({
                season: season._id.toString()
            });

            const teams = await HistoryTeamModel.create([
                createHistoryTeamData(historyDoc._id.toString(), {
                    name: 'Team A',
                    coachName: 'Coach A',
                    logoUrl: 'https://example.com/team-a.png'
                }),
                createHistoryTeamData(historyDoc._id.toString(), {
                    name: 'Team B',
                    coachName: 'Coach B',
                    logoUrl: 'https://example.com/team-b.png'
                }),
                createHistoryTeamData(historyDoc._id.toString(), {
                    name: 'Team C',
                    coachName: 'Coach C',
                    logoUrl: 'https://example.com/team-c.png'
                })
            ]);

            const regularSeasonStandings =
                await HistoryRegularSeasonStandingsModel.create({
                    season: season._id.toString(),
                    standings: [
                        {
                            place: 1,
                            teamId: teams[0]._id.toString(),
                            played: 14,
                            wins: 10,
                            draw: 2,
                            defeat: 2,
                            balance: 15,
                            points: 70,
                            ligueGroup: 'Group A'
                        },
                        {
                            place: 2,
                            teamId: teams[1]._id.toString(),
                            played: 14,
                            wins: 8,
                            draw: 3,
                            defeat: 3,
                            balance: 12,
                            points: 60,
                            ligueGroup: 'Group A'
                        }
                    ]
                } as HistoryRegularSeasonStandingsType);

            const playoffStandings = await HistoryPlayoffStandingsModel.create({
                season: season._id.toString(),
                standings: [
                    {
                        place: 1,
                        teamId: teams[0]._id.toString()
                    },
                    {
                        place: 2,
                        teamId: teams[1]._id.toString()
                    }
                ]
            } as HistoryPlayoffStandingsType);

            const playInStandings = await HistoryPlayInStandingsModel.create({
                season: season._id.toString(),
                standings: [
                    {
                        place: 1,
                        teamId: teams[2]._id.toString(),
                        played: 10,
                        wins: 7,
                        draw: 2,
                        defeat: 1,
                        balance: 10,
                        points: 50
                    }
                ]
            } as HistoryPlayinStandingsType);

            const grandPrixStandings =
                await HistoryGrandPrixStandingsModel.create({
                    season: season._id.toString(),
                    standings: [
                        {
                            place: 1,
                            teamId: teams[0]._id.toString(),
                            played: 10,
                            points: 150
                        },
                        {
                            place: 2,
                            teamId: teams[1]._id.toString(),
                            played: 10,
                            points: 130
                        }
                    ]
                } as HistoryGrandPrixStandingsType);

            await HistoryModel.findByIdAndUpdate(historyDoc._id, {
                regularSeason: regularSeasonStandings._id.toString(),
                playoff: playoffStandings._id.toString(),
                playIn: playInStandings._id.toString(),
                grandPrix: grandPrixStandings._id.toString()
            });

            const result: HistoryBySeasonReturnType =
                await HistoryModel.getHistoryBySeasonId(season._id.toString());

            expect(result).toBeDefined();

            // Test regular season
            expect(result.regularSeason).toHaveLength(2);
            expect(result.regularSeason?.[0]).toEqual(
                expect.objectContaining({
                    place: 1,
                    played: 14,
                    wins: 10,
                    draw: 2,
                    defeat: 2,
                    balance: 15,
                    points: 70,
                    ligueGroup: 'Group A',
                    teamId: teams[0]._id.toString(),
                    teamName: 'Team A'
                })
            );
            expect(result.regularSeason?.[1].teamName).toBe('Team B');

            // Test playoff
            expect(result.playoff).toHaveLength(2);
            expect(result.playoff?.[0]).toEqual(
                expect.objectContaining({
                    place: 1,
                    teamId: teams[0]._id.toString(),
                    teamName: 'Team A'
                })
            );

            // Test play-in
            expect(result.playIn).toHaveLength(1);
            expect(result.playIn?.[0]).toEqual(
                expect.objectContaining({
                    place: 1,
                    played: 10,
                    wins: 7,
                    draw: 2,
                    defeat: 1,
                    balance: 10,
                    points: 50,
                    teamId: teams[2]._id.toString(),
                    teamName: 'Team C'
                })
            );

            // Test grand prix
            expect(result.grandPrix).toHaveLength(2);
            expect(result.grandPrix?.[0]).toEqual(
                expect.objectContaining({
                    place: 1,
                    played: 10,
                    points: 150,
                    coachName: 'Coach A'
                })
            );
        });

        test('should throw error when history is not found for given seasonId', async () => {
            const fakeSeasonId = new mongoose.Types.ObjectId().toString();

            await expect(
                HistoryModel.getHistoryBySeasonId(fakeSeasonId)
            ).rejects.toThrow(
                `History not found for seasonId: ${fakeSeasonId}`
            );
        });

        test('should return null for missing segment references', async () => {
            const season = await SeasonOpsModel.create(
                createSeasonData('2024')
            );

            const historyDoc = await HistoryModel.create({
                season: season._id.toString()
                // regularSeason, playoff, playIn, grandPrix are all undefined
            });

            const teams = await HistoryTeamModel.create([
                createHistoryTeamData(historyDoc._id.toString(), {
                    name: 'Team A',
                    logoUrl: 'https://example.com/team-a.png'
                })
            ]);

            const regularSeasonStandings =
                await HistoryRegularSeasonStandingsModel.create({
                    season: season._id.toString(),
                    standings: [
                        {
                            place: 1,
                            teamId: teams[0]._id.toString(),
                            played: 14,
                            wins: 10,
                            draw: 2,
                            defeat: 2,
                            balance: 15,
                            points: 70,
                            ligueGroup: 'Group A'
                        }
                    ]
                } as HistoryRegularSeasonStandingsType);

            // Only set regularSeason, leave others null
            await HistoryModel.findByIdAndUpdate(historyDoc._id, {
                regularSeason: regularSeasonStandings._id.toString()
            });

            const result: HistoryBySeasonReturnType =
                await HistoryModel.getHistoryBySeasonId(season._id.toString());

            expect(result.regularSeason).toHaveLength(1);
            expect(result.regularSeason?.[0].teamName).toBe('Team A');

            expect(result.playoff).toBeNull();
            expect(result.playIn).toBeNull();
            expect(result.grandPrix).toBeNull();
        });
    });

    describe('saveSeasonToHistory', () => {
        test('should not save season in history if already exists', async () => {
            const season = await SeasonOpsModel.create(
                createSeasonData('2024')
            );

            await HistoryModel.create({ season: season._id.toString() });

            await expect(
                HistoryModel.saveSeasonToHistory(season._id.toString())
            ).rejects.toThrow(
                `Season history for seasonId: ${season._id.toString()} already exists`
            );

            const historyCount = await HistoryModel.countDocuments({
                season: season._id.toString()
            });
            expect(historyCount).toBe(1);
        });

        test('should save current season in history if not yet saved', async () => {
            const season = await SeasonOpsModel.create(
                createSeasonData('2025', { isCurrentSeason: true })
            );

            const ligueGroup = await new LigueGroupsModel({
                groupName: 'dolce'
            }).save();

            const user = await new UserModel({
                username: 'user-one',
                coachName: 'Coach One',
                email: 'user-one@example.com',
                password: 'Password1!',
                teamName: 'Team One',
                logoUrl: 'https://example.com/team-one.png',
                reachedPlayoff: false,
                isFirstRoundDraftOrderDraw: false,
                groupName: ligueGroup._id.toString(),
                bio: 'User one bio',
                cabinetTrophy: [],
                isAdmin: false
            } as UserType).save();

            const userTwo = await new UserModel({
                username: 'user-two',
                coachName: 'Coach Two',
                email: 'user-two@example.com',
                password: 'Password1!',
                teamName: 'Team Two',
                logoUrl: 'https://example.com/team-two.png',
                reachedPlayoff: false,
                isFirstRoundDraftOrderDraw: false,
                groupName: ligueGroup._id.toString(),
                bio: 'User two bio',
                cabinetTrophy: [],
                isAdmin: false
            } as UserType).save();

            const userThree = await new UserModel({
                username: 'user-three',
                coachName: 'Coach Three',
                email: 'user-three@example.com',
                password: 'Password1!',
                teamName: 'Team Three',
                logoUrl: 'https://example.com/team-three.png',
                reachedPlayoff: false,
                isFirstRoundDraftOrderDraw: false,
                groupName: ligueGroup._id.toString(),
                bio: 'User three bio',
                cabinetTrophy: [],
                isAdmin: false
            } as UserType).save();

            const userFour = await new UserModel({
                username: 'user-four',
                coachName: 'Coach Four',
                email: 'user-four@example.com',
                password: 'Password1!',
                teamName: 'Team Four',
                logoUrl: 'https://example.com/team-four.png',
                reachedPlayoff: false,
                isFirstRoundDraftOrderDraw: false,
                groupName: ligueGroup._id.toString(),
                bio: 'User four bio',
                cabinetTrophy: [],
                isAdmin: false
            } as UserType).save();

            await StandingsModel.create({
                place: 1,
                userId: user._id.toString(),
                played: 22,
                wins: 15,
                draw: 3,
                defeat: 4,
                balance: 40,
                totalScore: 820,
                points: 48,
                ligueGroupsId: ligueGroup._id.toString()
            });

            await SchedulePlayoffModel.create([
                {
                    stage: 'final',
                    roundNumber: 3,
                    userOneId: user._id.toString(),
                    userTwoId: userTwo._id.toString(),
                    userOneSeed: 1,
                    userTwoSeed: 2,
                    userOneScore: 44,
                    userTwoScore: 40
                },
                {
                    stage: 'final',
                    roundNumber: 4,
                    userOneId: user._id.toString(),
                    userTwoId: userTwo._id.toString(),
                    userOneSeed: 1,
                    userTwoSeed: 2,
                    userOneScore: 42,
                    userTwoScore: 36
                },
                {
                    stage: '3rdplace',
                    roundNumber: 3,
                    userOneId: userThree._id.toString(),
                    userTwoId: userFour._id.toString(),
                    userOneSeed: 3,
                    userTwoSeed: 4,
                    userOneScore: 44,
                    userTwoScore: 40
                },
                {
                    stage: '3rdplace',
                    roundNumber: 4,
                    userOneId: userThree._id.toString(),
                    userTwoId: userFour._id.toString(),
                    userOneSeed: 3,
                    userTwoSeed: 4,
                    userOneScore: 42,
                    userTwoScore: 36
                }
            ]);

            await HistoryTeamModel.create([
                createHistoryTeamData(
                    new mongoose.Types.ObjectId().toString(),
                    {
                        name: 'Team One',
                        coachName: 'Coach One'
                    }
                ),
                createHistoryTeamData(
                    new mongoose.Types.ObjectId().toString(),
                    {
                        name: 'Team Two',
                        coachName: 'Coach Two'
                    }
                ),
                createHistoryTeamData(
                    new mongoose.Types.ObjectId().toString(),
                    {
                        name: 'Team Three',
                        coachName: 'Coach Three'
                    }
                ),
                createHistoryTeamData(
                    new mongoose.Types.ObjectId().toString(),
                    {
                        name: 'Team Four',
                        coachName: 'Coach Four'
                    }
                )
            ]);

            const historyId = await HistoryModel.saveSeasonToHistory(
                season._id.toString()
            );

            const savedHistory = await HistoryModel.findById(historyId).exec();

            expect(savedHistory).not.toBeNull();
            expect(savedHistory?.season?.toString()).toBe(
                season._id.toString()
            );
            expect(savedHistory?.regularSeason).toBeDefined();
            expect(savedHistory?.playoff).toBeDefined();
        });
    });
});
