import 'server-only';

import type { ScoreDetailsReturnType } from '@/db/models/games/score-details';
import type {
    CachedScoreDetailsResultType,
    ScoreDetailsParamsType,
    ScoreDetailsResultType
} from '@/services/score-details/score-details.types';

import { cacheLife, cacheTag } from 'next/cache';

import { DBClient } from '@/db/db-client';
import {
    DatabaseRecordNotFoundError,
    InvalidReferenceError
} from '@/db/db.errors';
import ScoreDetailsModel from '@/db/models/games/score-details';
import ScoreDetailsPlayoffModel from '@/db/models/games/score-details-playoff';
import { CACHE_TAGS } from '@/services/cache/cache.constants';
import { mapTeam } from '@/services/score-details/score-details.utils';
import { isRoundPublished } from '@/services/services.utils';

const dbClient = new DBClient();

async function getCachedScoreDetails(
    params: ScoreDetailsParamsType
): Promise<CachedScoreDetailsResultType> {
    'use cache';

    cacheLife('days');
    const isPlayoff = params.seasonStage === 'playoff';
    cacheTag(
        CACHE_TAGS.publicData,
        CACHE_TAGS.season,
        CACHE_TAGS.teams,
        CACHE_TAGS.players,
        isPlayoff
            ? CACHE_TAGS.playoffSchedule
            : CACHE_TAGS.regularSeasonSchedule
    );

    await dbClient.connect();
    const detailsModel = isPlayoff
        ? ScoreDetailsPlayoffModel
        : ScoreDetailsModel;
    let details: ScoreDetailsReturnType;
    try {
        details = await detailsModel.getScoreDetailsByScheduleAndRoundId(
            params.scheduleId,
            params.roundNumber
        );
    } catch (error) {
        if (error instanceof InvalidReferenceError) {
            return { status: 'not-found' };
        }
        // A scheduled match may exist before its detail record is generated.
        if (error instanceof DatabaseRecordNotFoundError) {
            return { status: 'empty' };
        }

        throw error;
    }

    const isPublished = await isRoundPublished(params);
    if (!isPublished) {
        return { status: 'empty' };
    }

    return {
        status: 'available',
        details: {
            teamOne: mapTeam(details.teamOne),
            teamTwo: mapTeam(details.teamTwo),
            userOneScore: details.userOneScore,
            userTwoScore: details.userTwoScore
        }
    };
}

export async function getScoreDetails(
    params: ScoreDetailsParamsType
): Promise<ScoreDetailsResultType> {
    try {
        return await getCachedScoreDetails(params);
    } catch (error) {
        console.error('Error fetching match score details:', error);
        return { status: 'unavailable' };
    }
}
