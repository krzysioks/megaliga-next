import 'server-only';

import type {
    RoundMatchSlugParamsType,
    RoundResultsMatchType,
    RoundResultsParamsType,
    RoundResultsType
} from '@/services/results/results.types';

import { cacheLife, cacheTag } from 'next/cache';

import { DBClient } from '@/db/db-client';
import { DatabaseRecordNotFoundError } from '@/db/db.errors';
import MegaligaScoresCmsModel from '@/db/models/cms/megaliga-scores-cms';
import ScheduleModel from '@/db/models/games/schedule';
import SchedulePlayoffModel from '@/db/models/games/schedule-playoff';
import LigueGroupsModel from '@/db/models/ligue-groups';
import { CACHE_TAGS } from '@/services/cache/cache.constants';
import { isRoundPublished } from '@/services/services.utils';
import { getMatchRouteKeys } from '@/utils/results.utils';

const dbClient = new DBClient();

async function getCachedRoundCmsContent(
    params: RoundResultsParamsType
): Promise<RoundResultsType['cmsContent']> {
    'use cache';

    cacheLife('days');
    cacheTag(CACHE_TAGS.publicData, CACHE_TAGS.scoresCms);
    await dbClient.connect();

    try {
        return await MegaligaScoresCmsModel.getCmsBlockByRoundAndStage(
            params.roundNumber,
            params.seasonStage
        );
    } catch (error) {
        if (error instanceof DatabaseRecordNotFoundError) {
            return null;
        }

        throw error;
    }
}

async function getRegularSeasonMatches(roundNumber: number) {
    const groups = await LigueGroupsModel.find()
        .select('_id')
        .sort({ groupName: 1, _id: 1 })
        .lean()
        .exec();
    const schedules = await Promise.all(
        groups.map(group => {
            return ScheduleModel.getScheduleByRound(
                roundNumber,
                group._id.toString()
            );
        })
    );
    return schedules.flat();
}

async function getPlayoffMatches(roundNumber: number) {
    try {
        return await SchedulePlayoffModel.getScheduleByRound(roundNumber);
    } catch (error) {
        if (error instanceof DatabaseRecordNotFoundError) {
            return [];
        }

        throw error;
    }
}

async function getCachedRoundMatches(
    params: RoundResultsParamsType
): Promise<RoundResultsMatchType[]> {
    'use cache';

    cacheLife('days');
    cacheTag(CACHE_TAGS.publicData, CACHE_TAGS.season, CACHE_TAGS.teams);
    const isRegularSeason = params.seasonStage === 'regularSeason';
    if (isRegularSeason) {
        cacheTag(CACHE_TAGS.regularSeasonSchedule, CACHE_TAGS.groups);
    } else {
        cacheTag(CACHE_TAGS.playoffSchedule);
    }

    await dbClient.connect();
    const schedules = isRegularSeason
        ? await getRegularSeasonMatches(params.roundNumber)
        : await getPlayoffMatches(params.roundNumber);
    if (!schedules.length) {
        return [];
    }

    const isPublished = await isRoundPublished(params);
    return schedules.map(schedule => {
        return {
            id: schedule.id.toString(),
            userOne: schedule.userOne,
            userTwo: schedule.userTwo,
            userOneScore: isPublished ? (schedule.userOneScore ?? null) : null,
            userTwoScore: isPublished ? (schedule.userTwoScore ?? null) : null
        };
    });
}

export async function getRoundResults(
    params: RoundResultsParamsType
): Promise<RoundResultsType> {
    const [cmsContent, matches] = await Promise.all([
        getCachedRoundCmsContent(params).catch(error => {
            console.error('Error fetching round schedule CMS content:', error);
            return null;
        }),
        getCachedRoundMatches(params).catch(error => {
            console.error('Error fetching round matches:', error);
            return [];
        })
    ]);
    return { cmsContent, matches };
}

export async function getRoundMatchIdBySlug(
    params: RoundMatchSlugParamsType
): Promise<string | null | undefined> {
    try {
        const matches = await getCachedRoundMatches({
            seasonStage: params.seasonStage,
            roundNumber: params.roundNumber
        });
        const routeKeys = getMatchRouteKeys(matches);

        return matches[routeKeys.indexOf(params.slug)]?.id ?? null;
    } catch (error) {
        console.error('Error fetching round matches:', error);
        return undefined;
    }
}
