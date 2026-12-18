import 'server-only';

import type { StandingsReturnType } from '@/db/models/standings';
import type {
    StandingsPlayoffBracketType,
    StandingsPlayoffMatchupType,
    StandingsPlayoffStageType,
    StandingsRowType
} from '@/services/standings/standings.types';

import { cacheLife, cacheTag } from 'next/cache';

import { DBClient } from '@/db/db-client';
import { REGULAR_SEASON_GROUP_NAMES, USERS_NOT_FOUND } from '@/db/db.constants';
import SchedulePlayoffModel from '@/db/models/games/schedule-playoff';
import SeasonOpsModel from '@/db/models/season-ops';
import StandingsModel from '@/db/models/standings';
import UserModel from '@/db/models/user';
import { CACHE_TAGS } from '@/services/cache/cache.constants';
import {
    PLAYOFF_STAGE_ROUNDS,
    STANDINGS_NOT_FOUND
} from '@/services/standings/standings.constants';
import { resolvePlayoffResult } from '@/services/standings/standings.utils';

import '@/db/models/ligue-groups';

const dbClient = new DBClient();

async function getInitialStandings(): Promise<StandingsRowType[]> {
    try {
        const users = await UserModel.getAllUsers();
        return users
            .filter(user => REGULAR_SEASON_GROUP_NAMES.includes(user.groupName))
            .map((user, index) => {
                return {
                    userId: user.userId,
                    teamName: user.teamName,
                    place: index + 1,
                    played: 0,
                    wins: 0,
                    draw: 0,
                    defeat: 0,
                    totalScore: 0,
                    balance: 0,
                    points: 0
                };
            });
    } catch (error) {
        if (error instanceof Error && error.message === USERS_NOT_FOUND) {
            return [];
        }

        throw error;
    }
}

async function getCachedMegaligaStandings(): Promise<StandingsRowType[]> {
    'use cache';

    cacheLife('days');
    cacheTag(
        CACHE_TAGS.publicData,
        CACHE_TAGS.season,
        CACHE_TAGS.teams,
        CACHE_TAGS.standings
    );
    await dbClient.connect();

    let standings: StandingsReturnType[];
    try {
        standings = await StandingsModel.getStandings();
    } catch (error) {
        if (error instanceof Error && error.message === STANDINGS_NOT_FOUND) {
            cacheTag(CACHE_TAGS.groups);
            return getInitialStandings();
        }

        throw error;
    }

    return standings.map(row => {
        return {
            userId: row.userId?.toString() ?? '',
            teamName: row.teamName,
            place: row.place,
            played: row.played,
            wins: row.wins,
            draw: row.draw,
            defeat: row.defeat,
            balance: row.balance,
            points: row.points,
            totalScore: row.totalScore
        };
    });
}

export async function getMegaligaStandings(): Promise<StandingsRowType[]> {
    try {
        return await getCachedMegaligaStandings();
    } catch (error) {
        console.error('Error fetching Megaliga standings:', error);
        return [];
    }
}

async function getCachedPlayoffStage(
    stage: StandingsPlayoffStageType
): Promise<StandingsPlayoffMatchupType[]> {
    'use cache';

    cacheLife('days');
    cacheTag(
        CACHE_TAGS.publicData,
        CACHE_TAGS.season,
        CACHE_TAGS.teams,
        CACHE_TAGS.playoffSchedule
    );
    await dbClient.connect();

    const [matchups, season] = await Promise.all([
        SchedulePlayoffModel.getScheduleByStage(stage),
        SeasonOpsModel.findOne({ isCurrentSeason: true })
            .select('isScoreCalculatdedPlayoff')
            .lean()
            .exec()
    ]);
    const [firstRound, secondRound] = PLAYOFF_STAGE_ROUNDS[stage];
    const publishedRounds = season?.isScoreCalculatdedPlayoff;
    const isFirstGamePublished = publishedRounds?.[firstRound] === true;
    const isSecondGamePublished = publishedRounds?.[secondRound] === true;

    return matchups
        .map(({ id, matchupOne, matchupTwo }) => {
            const firstGame = isFirstGamePublished ? matchupOne : null;
            const secondGame = isSecondGamePublished ? matchupTwo : null;
            const result =
                firstGame && secondGame
                    ? resolvePlayoffResult({
                          firstLeg: firstGame,
                          secondLeg: secondGame
                      })
                    : null;

            return {
                id: id.toString(),
                teamOne: {
                    teamName: matchupOne.teamOne.teamName,
                    logoUrl: matchupOne.teamOne.logoUrl,
                    seed: matchupOne.teamOne.seed,
                    firstGameScore: firstGame?.teamOne.score ?? null,
                    secondGameScore: secondGame?.teamOne.score ?? null,
                    totalScore: result?.teamOneScore ?? null
                },
                teamTwo: {
                    teamName: matchupOne.teamTwo.teamName,
                    logoUrl: matchupOne.teamTwo.logoUrl,
                    seed: matchupOne.teamTwo.seed,
                    firstGameScore: firstGame?.teamTwo.score ?? null,
                    secondGameScore: secondGame?.teamTwo.score ?? null,
                    totalScore: result?.teamTwoScore ?? null
                },
                winner: result?.winner ?? null
            };
        })
        .sort((first, second) => {
            return (
                Math.min(first.teamOne.seed, first.teamTwo.seed) -
                Math.min(second.teamOne.seed, second.teamTwo.seed)
            );
        });
}

async function getPlayoffStage(stage: StandingsPlayoffStageType) {
    try {
        return await getCachedPlayoffStage(stage);
    } catch (error) {
        console.error(
            `Error fetching playoff standings stage ${stage}:`,
            error
        );
        return null;
    }
}

export async function getPlayoffBracket(): Promise<StandingsPlayoffBracketType> {
    const [semifinals, finals, thirdPlaceMatchups] = await Promise.all([
        getPlayoffStage('semifinal'),
        getPlayoffStage('final'),
        getPlayoffStage('3rdplace')
    ]);
    const final = finals?.[0] ?? null;
    const winner = final?.winner ? final[final.winner] : null;
    return {
        semifinals: semifinals ?? [],
        final,
        thirdPlace: thirdPlaceMatchups?.[0] ?? null,
        champion: winner
            ? { teamName: winner.teamName, logoUrl: winner.logoUrl }
            : null
    };
}
