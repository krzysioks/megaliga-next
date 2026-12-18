import mongoose from 'mongoose';

import {
    CALCULATION_HEAT_KEYS,
    STARTING_LINEUP_POSITION_KEYS
} from '@/db/db.constants';
import ScheduleModel from '@/db/models/games/schedule';
import SchedulePlayoffModel from '@/db/models/games/schedule-playoff';
import ScoreDetailsModel from '@/db/models/games/score-details';
import ScoreDetailsPlayoffModel from '@/db/models/games/score-details-playoff';
import SetPlaysDataModel from '@/db/models/games/set-plays-data';
import SetPlaysDataPlayoffModel from '@/db/models/games/set-plays-data-playoff';
import StartingLineupModel from '@/db/models/games/starting-lineup';
import StartingLineupPlayoffModel from '@/db/models/games/starting-lineup-playoff';
import PlayersModel from '@/db/models/players';
import { playerSchema, SetPlayEnumType } from '@/db/models/schema.types';
import SeasonOpsModel from '@/db/models/season-ops';
import SetPlaysModel from '@/db/models/set-plays';
import { E2E_DATABASE_NAME } from '@/test-config/e2e.constants';

const demoRoundNumbers = { regularSeason: 5, playoff: 4 } as const;
const demoHeats = [
    [3, 2, 0, 3, 2, 1, null],
    [2, 3, 1, 0, 2, null, null],
    [1, 0, 2, 2, 3, null, null],
    [0, 1, 3, 2, 1, null, null],
    [2, 1, 1, 0, 2, 2, 1]
] as const;

export async function seedScoreDetailsFixture() {
    if (
        mongoose.connection.name !== E2E_DATABASE_NAME ||
        mongoose.connection.host !== '127.0.0.1'
    ) {
        throw new Error(
            'Score detail fixtures require the local E2E database.'
        );
    }

    const tactical = await SetPlaysModel.create({
        name: 'Taktyczna',
        type: SetPlayEnumType.Taktyczna
    });

    for (const stage of ['regularSeason', 'playoff'] as const) {
        const roundNumber = demoRoundNumbers[stage];
        const isPlayoff = stage === 'playoff';
        const Lineup = isPlayoff
            ? StartingLineupPlayoffModel
            : StartingLineupModel;
        const Selections = isPlayoff
            ? SetPlaysDataPlayoffModel
            : SetPlaysDataModel;
        const Details = isPlayoff
            ? ScoreDetailsPlayoffModel
            : ScoreDetailsModel;
        const schedules = await (isPlayoff
            ? SchedulePlayoffModel.find({ roundNumber }).lean().exec()
            : ScheduleModel.find({ roundNumber }).lean().exec());

        for (const [matchIndex, schedule] of schedules.entries()) {
            const teams = await Promise.all(
                [schedule.userOneId, schedule.userTwoId].map(
                    async (userId, side) => {
                        if (!userId) {
                            throw new Error(
                                'Fixture schedule is missing a team.'
                            );
                        }
                        const riders = await PlayersModel.insertMany(
                            STARTING_LINEUP_POSITION_KEYS.map(
                                (_, riderIndex) => ({
                                    extraligaPlayerName: `Zawodnik testowy ${matchIndex + 1}.${side + 1}.${riderIndex + 1}`,
                                    isJunior:
                                        riderIndex ===
                                        STARTING_LINEUP_POSITION_KEYS.length - 1
                                })
                            )
                        );
                        const ids = riders.map(rider => rider._id.toString());
                        const lineup = await new Lineup({
                            userId,
                            roundNumber,
                            ...Object.fromEntries(
                                STARTING_LINEUP_POSITION_KEYS.map(
                                    (key, index) => [key, ids[index]]
                                )
                            ),
                            roles: {
                                pn: { playerId: ids[2], isDisabled: false },
                                kb: ids[3],
                                p: ids[4]
                            }
                        }).save();
                        await new Selections({
                            startingLineupId: lineup._id,
                            setPlayList: [{ setPlayId: tactical._id }]
                        }).save();

                        const players = ids.map((playerId, riderIndex) => {
                            const values =
                                demoHeats[
                                    (riderIndex + side + matchIndex) %
                                        demoHeats.length
                                ];
                            return playerSchema.parse({
                                playerId,
                                ...Object.fromEntries(
                                    CALCULATION_HEAT_KEYS.map((key, index) => [
                                        key,
                                        {
                                            value: values[index],
                                            bonus: values[index] === 2,
                                            isNominated: index >= 4
                                        }
                                    ])
                                )
                            });
                        });
                        return {
                            userId,
                            startingLineupId: lineup._id.toString(),
                            players
                        };
                    }
                )
            );
            await new Details({
                roundNumber,
                scheduleId: schedule._id.toString(),
                teamOne: teams[0],
                teamTwo: teams[1]
            }).save();
        }

        await Details.calculateScoresByRound(roundNumber);
        if (
            !(await SeasonOpsModel.getScoreCalculationStatusByRound(
                roundNumber,
                stage
            ))
        ) {
            throw new Error(`Fixture round ${roundNumber} is unpublished.`);
        }

        for (const schedule of schedules) {
            const result = await Details.getScoreDetailsByScheduleAndRoundId(
                schedule._id.toString(),
                roundNumber
            );
            if (
                typeof result.userOneScore !== 'number' ||
                typeof result.userTwoScore !== 'number' ||
                [result.teamOne, result.teamTwo].some(team => {
                    return (
                        !team.trainer ||
                        !team.setPlayDescriptions.includes('Taktyczna') ||
                        team.players.length !==
                            STARTING_LINEUP_POSITION_KEYS.length ||
                        !team.players.some(
                            player => player.comment && player.setPlay > 0
                        )
                    );
                })
            ) {
                throw new Error(
                    `Incomplete calculated details for fixture round ${roundNumber}.`
                );
            }
        }
        console.log(
            `Calculated and verified ${schedules.length} ${stage} matches for round ${roundNumber}.`
        );
    }
}
