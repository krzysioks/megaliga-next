import type { ScheduleType } from '@/db/models/games/schedule';
import type { SchedulePlayoffType } from '@/db/models/games/schedule-playoff';
import type { ScoreDetailsType } from '@/db/models/games/score-details';
import type { ScoreDetailsPlayoffType } from '@/db/models/games/score-details-playoff';
import type { SetPlaysDataType } from '@/db/models/games/set-plays-data';
import type { SetPlayPlayoffDataType } from '@/db/models/games/set-plays-data-playoff';
import type { StartingLineupType } from '@/db/models/games/starting-lineup';
import type { StartingLineupPlayoffType } from '@/db/models/games/starting-lineup-playoff';
import type { PlayersType } from '@/db/models/players';
import type {
    default as RegisteredSeasonOpsModel,
    SeasonOpsType
} from '@/db/models/season-ops';
import type { SetPlaysType } from '@/db/models/set-plays';
import type { UserType } from '@/db/models/user';

import mongoose from 'mongoose';

import { DBClient } from '@/db/db-client';
import { SetPlayEnumType } from '@/db/models/schema.types';
import { getScoreDetails } from '@/services/score-details';

jest.mock('next/cache', () => ({ cacheLife: jest.fn(), cacheTag: jest.fn() }));

// Fixture setup uses only models loaded by the service's cold import.
const ScheduleModel = mongoose.model<ScheduleType>('Schedule');
const SchedulePlayoffModel =
    mongoose.model<SchedulePlayoffType>('SchedulePlayoff');
const ScoreDetailsModel = mongoose.model<ScoreDetailsType>('ScoreDetails');
const ScoreDetailsPlayoffModel = mongoose.model<ScoreDetailsPlayoffType>(
    'ScoreDetailsPlayoff'
);
const SetPlaysDataModel = mongoose.model<SetPlaysDataType>('SetPlaysData');
const SetPlayPlayoffDataModel =
    mongoose.model<SetPlayPlayoffDataType>('SetPlayPlayoffData');
const StartingLineupModel =
    mongoose.model<StartingLineupType>('StartingLineup');
const StartingLineupPlayoffModel = mongoose.model<StartingLineupPlayoffType>(
    'StartingLineupPlayoff'
);
const PlayersModel = mongoose.model<PlayersType>('Players');
const SeasonOpsModel = mongoose.model<
    SeasonOpsType,
    typeof RegisteredSeasonOpsModel
>('SeasonOps');
const SetPlaysModel = mongoose.model<SetPlaysType>('SetPlays');
const UserModel = mongoose.model<UserType>('User');

const megaligaRound = { roundNumber: 1, seasonStage: 'regularSeason' } as const;
const playoffRound = { roundNumber: 1, seasonStage: 'playoff' } as const;
const stageRounds = [megaligaRound, playoffRound];
const primaryTeamNames = ['Amber Speedway', 'Cobalt Speedway'];
const otherTeamNames = ['Emerald Racers', 'Silver Racers'];
const riderNames = [
    'Rider First',
    'Rider Second',
    'Rider Third',
    'Rider Fourth',
    'Rider Fifth'
];
const trainer = { heatOne: 0, heatTwo: 2, setPlay: 1, comment: 'Taktyczna 1' };
// The model fills unsaved trainer scores with zeros; calculated rounds always save them.
const unsavedTrainer = {
    heatOne: 0,
    heatTwo: 0,
    heatThree: 0,
    heatFour: 0,
    heatFive: 0,
    heatSix: 0,
    heatSeven: 0,
    setPlay: 0,
    comment: undefined
};

async function seedTeams(teamNames: string[]) {
    const [home, away] = await UserModel.insertMany(
        teamNames.map(teamName => {
            const username = teamName.toLowerCase().replaceAll(' ', '-');
            return {
                teamName,
                logoUrl: `/media/logos/${username}.webp`,
                username,
                coachName: `${teamName} Coach`,
                email: `${username}@example.com`,
                password: 'Password1!'
            };
        })
    );
    return { userOneId: home._id.toString(), userTwoId: away._id.toString() };
}

async function clearFixtures() {
    await Promise.all([
        ScoreDetailsModel.deleteMany(),
        ScoreDetailsPlayoffModel.deleteMany(),
        ScheduleModel.deleteMany(),
        SchedulePlayoffModel.deleteMany(),
        SetPlaysDataModel.deleteMany(),
        SetPlayPlayoffDataModel.deleteMany(),
        StartingLineupModel.deleteMany(),
        StartingLineupPlayoffModel.deleteMany(),
        PlayersModel.deleteMany(),
        SeasonOpsModel.deleteMany(),
        SetPlaysModel.deleteMany(),
        UserModel.deleteMany()
    ]);
}

async function seedSeason(isPublished: boolean) {
    return await SeasonOpsModel.create({
        name: '2026',
        numberOfGroups: 2,
        isCurrentSeason: true,
        isScoreCalculatded: { 1: isPublished },
        isScoreCalculatdedPlayoff: { 1: isPublished }
    });
}

async function seedSchedules(teamNames = primaryTeamNames) {
    const teams = await seedTeams(teamNames);
    const [regularSeason, playoff] = await Promise.all([
        ScheduleModel.create({ ...teams, roundNumber: 1, userOneScore: 0 }),
        SchedulePlayoffModel.create({
            userOneId: teams.userTwoId,
            userTwoId: teams.userOneId,
            roundNumber: 1,
            stage: 'semifinal',
            userOneSeed: 1,
            userTwoSeed: 4,
            userOneScore: 52,
            userTwoScore: 36
        })
    ]);
    return { regularSeason, playoff };
}

async function seedMatches(teamNames = primaryTeamNames) {
    const schedules = await seedSchedules(teamNames);
    for (const { seasonStage } of stageRounds) {
        const schedule = schedules[seasonStage];
        const Details =
            seasonStage === 'playoff'
                ? ScoreDetailsPlayoffModel
                : ScoreDetailsModel;
        await new Details({
            scheduleId: schedule._id,
            roundNumber: schedule.roundNumber,
            teamOne: { userId: schedule.userOneId },
            teamTwo: { userId: schedule.userTwoId }
        }).save();
    }
    return schedules;
}

async function seedScoredMatches() {
    const schedules = await seedSchedules();
    const riders = await PlayersModel.insertMany(
        riderNames.map(extraligaPlayerName => ({ extraligaPlayerName }))
    );
    const [first, second, third, fourth, fifth] = riders;
    const tactical = await SetPlaysModel.create({
        name: 'Taktyczna',
        type: SetPlayEnumType.Taktyczna
    });

    for (const { seasonStage } of stageRounds) {
        const schedule = schedules[seasonStage];
        const isPlayoff = seasonStage === 'playoff';
        const Lineup = isPlayoff
            ? StartingLineupPlayoffModel
            : StartingLineupModel;
        const Selections = isPlayoff
            ? SetPlayPlayoffDataModel
            : SetPlaysDataModel;
        const Details = isPlayoff
            ? ScoreDetailsPlayoffModel
            : ScoreDetailsModel;
        const lineup = await new Lineup({
            userId: schedule.userOneId,
            roundNumber: schedule.roundNumber,
            playerOne: first._id,
            playerTwo: second._id,
            playerThree: third._id,
            playerFour: fourth._id,
            playerFive: fifth._id,
            roles: { pn: { playerId: third._id }, kb: fourth._id, p: fifth._id }
        }).save();
        await new Selections({
            startingLineupId: lineup._id,
            setPlayList: [{ setPlayId: tactical._id }]
        }).save();

        await new Details({
            scheduleId: schedule._id,
            roundNumber: schedule.roundNumber,
            teamOne: {
                userId: schedule.userOneId,
                startingLineupId: lineup._id,
                players: [
                    {
                        playerId: first._id,
                        heatOne: { value: 0 },
                        heatTwo: { value: 3, bonus: true },
                        setPlay: 0,
                        comment: 'Taktyczna 0'
                    },
                    { playerId: second._id }
                ],
                trainer
            },
            teamTwo: { userId: schedule.userTwoId }
        }).save();
    }

    return schedules;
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

describe('getScoreDetails', () => {
    test.each(['details', 'publication'] as const)(
        'Should report a %s read failure and return details once the read recovers',
        async failedRead => {
            const { playoff } = await seedMatches();
            await seedSeason(true);
            const params = {
                ...playoffRound,
                scheduleId: playoff._id.toString()
            };
            const error = new Error('Temporary error reading match details');
            const collection =
                failedRead === 'details'
                    ? ScoreDetailsPlayoffModel.collection
                    : SeasonOpsModel.collection;
            jest.spyOn(collection, 'findOne').mockRejectedValueOnce(error);

            await expect(getScoreDetails(params)).resolves.toEqual({
                status: 'unavailable'
            });
            expect(console.error).toHaveBeenCalledWith(
                'Error fetching match score details:',
                error
            );
            await expect(getScoreDetails(params)).resolves.toMatchObject({
                status: 'available',
                details: { userOneScore: 52, userTwoScore: 36 }
            });
        }
    );

    test.each(stageRounds)(
        'Should report a missing $seasonStage schedule as not found before publication',
        async round => {
            await seedSeason(false);
            const scheduleId = new mongoose.Types.ObjectId().toString();

            await expect(
                getScoreDetails({ ...round, scheduleId })
            ).resolves.toEqual({
                status: 'not-found'
            });
            expect(console.error).not.toHaveBeenCalled();
        }
    );

    test.each(stageRounds)(
        'Should reject a $seasonStage link to a schedule from the other stage',
        async round => {
            const { regularSeason, playoff } = await seedMatches();
            await seedSeason(true);
            const schedule =
                round.seasonStage === 'playoff' ? regularSeason : playoff;

            await expect(
                getScoreDetails({
                    ...round,
                    scheduleId: schedule._id.toString()
                })
            ).resolves.toEqual({ status: 'not-found' });
            expect(console.error).not.toHaveBeenCalled();
        }
    );

    test.each(stageRounds)(
        'Should reject a $seasonStage link to the wrong round even before that round is published',
        async round => {
            const schedules = await seedMatches();
            await seedSeason(true);
            const scheduleId = schedules[round.seasonStage]._id.toString();

            await expect(
                getScoreDetails({ ...round, scheduleId, roundNumber: 2 })
            ).resolves.toEqual({ status: 'not-found' });
            expect(console.error).not.toHaveBeenCalled();
        }
    );

    test.each(stageRounds)(
        'Should reject a $seasonStage detail whose stored round disagrees with its schedule',
        async round => {
            const schedules = await seedMatches();
            const season = await seedSeason(true);
            const schedule = schedules[round.seasonStage];
            const collection =
                round.seasonStage === 'playoff'
                    ? ScoreDetailsPlayoffModel.collection
                    : ScoreDetailsModel.collection;
            await collection.updateOne(
                { scheduleId: schedule._id },
                { $set: { roundNumber: 2 } }
            );
            await SeasonOpsModel.setRoundScoreCalculationDate(
                season._id,
                2,
                round.seasonStage
            );

            await expect(
                getScoreDetails({
                    ...round,
                    scheduleId: schedule._id.toString(),
                    roundNumber: 2
                })
            ).resolves.toEqual({ status: 'not-found' });
        }
    );

    test.each(stageRounds)(
        'Should return an empty result for a valid $seasonStage schedule without details',
        async round => {
            const schedules = await seedSchedules();
            await seedSeason(true);
            const scheduleId = schedules[round.seasonStage]._id.toString();

            await expect(
                getScoreDetails({ ...round, scheduleId })
            ).resolves.toEqual({
                status: 'empty'
            });
            expect(console.error).not.toHaveBeenCalled();
        }
    );

    test.each(stageRounds)(
        'Should withhold $seasonStage match details before publication and after withdrawal',
        async round => {
            const schedules = await seedMatches();
            const season = await seedSeason(false);
            const params = {
                ...round,
                scheduleId: schedules[round.seasonStage]._id.toString()
            };

            await expect(getScoreDetails(params)).resolves.toEqual({
                status: 'empty'
            });
            await SeasonOpsModel.setRoundScoreCalculationDate(
                season._id,
                round.roundNumber,
                round.seasonStage
            );
            await expect(getScoreDetails(params)).resolves.toMatchObject({
                status: 'available'
            });
            await SeasonOpsModel.invalidateScoreCalculationByRound(
                round.roundNumber,
                round.seasonStage
            );
            await expect(getScoreDetails(params)).resolves.toEqual({
                status: 'empty'
            });
            expect(console.error).not.toHaveBeenCalled();
        }
    );

    test('Should withhold details when there is no current season', async () => {
        const { regularSeason } = await seedMatches();
        const scheduleId = regularSeason._id.toString();

        await expect(
            getScoreDetails({ ...megaligaRound, scheduleId })
        ).resolves.toEqual({ status: 'empty' });
        expect(console.error).not.toHaveBeenCalled();
    });

    test('Should return both teams for a published Megaliga match with a saved zero and a missing total', async () => {
        const { regularSeason } = await seedMatches();
        await seedSeason(true);
        const scheduleId = regularSeason._id.toString();

        await expect(
            getScoreDetails({ ...megaligaRound, scheduleId })
        ).resolves.toStrictEqual({
            status: 'available',
            details: {
                teamOne: {
                    teamName: 'Amber Speedway',
                    players: [],
                    trainer: unsavedTrainer,
                    setPlayDescriptions: ''
                },
                teamTwo: {
                    teamName: 'Cobalt Speedway',
                    players: [],
                    trainer: unsavedTrainer,
                    setPlayDescriptions: ''
                },
                userOneScore: 0,
                userTwoScore: undefined
            }
        });
    });

    test('Should return each stage’s saved totals, rider heats, trainer scores and set plays for the same round number', async () => {
        const otherMatches = await seedMatches(otherTeamNames);
        const { regularSeason, playoff } = await seedScoredMatches();
        await seedSeason(true);
        const [megaligaResult, playoffResult] = await Promise.all([
            getScoreDetails({
                ...megaligaRound,
                scheduleId: regularSeason._id.toString()
            }),
            getScoreDetails({
                ...playoffRound,
                scheduleId: playoff._id.toString()
            })
        ]);
        expect(megaligaResult).toMatchObject({
            status: 'available',
            details: {
                teamOne: { teamName: 'Amber Speedway' },
                teamTwo: { teamName: 'Cobalt Speedway' },
                userOneScore: 0,
                userTwoScore: undefined
            }
        });
        expect(playoffResult).toMatchObject({
            status: 'available',
            details: {
                teamOne: { teamName: 'Cobalt Speedway' },
                teamTwo: { teamName: 'Amber Speedway' },
                userOneScore: 52,
                userTwoScore: 36
            }
        });
        await expect(
            Promise.all([
                getScoreDetails({
                    ...megaligaRound,
                    scheduleId: otherMatches.regularSeason._id.toString()
                }),
                getScoreDetails({
                    ...playoffRound,
                    scheduleId: otherMatches.playoff._id.toString()
                })
            ])
        ).resolves.toMatchObject([
            {
                status: 'available',
                details: {
                    teamOne: { teamName: 'Emerald Racers' },
                    teamTwo: { teamName: 'Silver Racers' }
                }
            },
            {
                status: 'available',
                details: {
                    teamOne: { teamName: 'Silver Racers' },
                    teamTwo: { teamName: 'Emerald Racers' }
                }
            }
        ]);
        for (const result of [megaligaResult, playoffResult]) {
            if (result.status !== 'available') {
                throw new Error(
                    'Expected score details for the published match'
                );
            }
            expect(result.details.teamOne.setPlayDescriptions).toBe(
                'PN - Rider Third, KB - Rider Fourth, P - Rider Fifth, Taktyczna:'
            );
            expect(result.details.teamOne.players).toStrictEqual([
                {
                    extraligaPlayerName: 'Rider First',
                    heatOne: 0,
                    heatTwo: 3,
                    heatThree: null,
                    heatFour: null,
                    heatFive: null,
                    heatSix: null,
                    heatSeven: null,
                    setPlay: 0,
                    comment: 'Taktyczna 0'
                },
                {
                    extraligaPlayerName: 'Rider Second',
                    heatOne: null,
                    heatTwo: null,
                    heatThree: null,
                    heatFour: null,
                    heatFive: null,
                    heatSix: null,
                    heatSeven: null,
                    setPlay: 0,
                    comment: undefined
                }
            ]);
            expect(result.details.teamOne.trainer).toStrictEqual({
                ...unsavedTrainer,
                ...trainer
            });
            expect(result.details.teamTwo.trainer).toStrictEqual(
                unsavedTrainer
            );
        }
    });
});
