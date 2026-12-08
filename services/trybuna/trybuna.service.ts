import 'server-only';

import type { ChampionsHistoryDtoType } from '@/db/models/history/history-champion';
import type { ChampionsHistoryGrandPrixDtoType } from '@/db/models/history/history-grand-prix-champion';
import type {
    TrybunaChampionHistoryReturnType,
    TrybunaChampionsReturnType,
    TrybunaDraftOrderReturnType,
    TrybunaDraftOpsReturnType,
    TrybunaLatestResultsRoundReturnType,
    TrybunaResultGroupType,
    TrybunaResultsReturnType
} from '@/services/trybuna/trybuna.types';

import { cacheLife, cacheTag } from 'next/cache';

import { DBClient } from '@/db/db-client';
import {
    CHAMPION_NOT_FOUND,
    MIN_REGULAR_SEASON_MATCH_COUNT,
    PLAYOFF_MATCH_COUNT
} from '@/db/db.constants';
import ChampionModel from '@/db/models/champion';
import ChampionGrandPrixModel from '@/db/models/champion-grand-prix';
import DraftOpsModel from '@/db/models/draft/draft-ops';
import DraftOrderDolceModel from '@/db/models/draft/draft-order-dolce';
import DraftOrderGabbanaModel from '@/db/models/draft/draft-order-gabbana';
import DraftOrderPlayoffModel from '@/db/models/draft/draft-order-playoff';
import ScheduleModel from '@/db/models/games/schedule';
import SchedulePlayoffModel from '@/db/models/games/schedule-playoff';
import HistoryChampionModel from '@/db/models/history/history-champion';
import HistoryGrandPrixChampionModel from '@/db/models/history/history-grand-prix-champion';
import LigueGroupsModel from '@/db/models/ligue-groups';
import SeasonOpsModel from '@/db/models/season-ops';
import { CACHE_TAGS } from '@/services/cache/cache.constants';
import { PLAYOFF_STAGES } from '@/services/trybuna/trybuna.constants';
import {
    getLatestPublishedRound,
    mapMatchResults
} from '@/services/trybuna/trybuna.utils';

const dbClient = new DBClient();

async function getCachedMegaligaChampion(): Promise<
    TrybunaChampionsReturnType['megaliga']
> {
    'use cache';

    cacheLife('halfYear');
    cacheTag(CACHE_TAGS.publicData, CACHE_TAGS.champions, CACHE_TAGS.teams);
    await dbClient.connect();
    try {
        return await ChampionModel.getChampion();
    } catch (error) {
        if (error instanceof Error && error.message === CHAMPION_NOT_FOUND) {
            return null;
        }

        throw error;
    }
}

async function getCachedGrandPrixChampion(): Promise<
    TrybunaChampionsReturnType['grandPrix']
> {
    'use cache';

    cacheLife('halfYear');
    cacheTag(CACHE_TAGS.publicData, CACHE_TAGS.champions, CACHE_TAGS.teams);
    await dbClient.connect();
    try {
        return await ChampionGrandPrixModel.getChampion();
    } catch (error) {
        if (error instanceof Error && error.message === CHAMPION_NOT_FOUND) {
            return null;
        }

        throw error;
    }
}

export async function getCurrentChampions(): Promise<TrybunaChampionsReturnType> {
    const [megaliga, grandPrix] = await Promise.all([
        getCachedMegaligaChampion().catch(error => {
            console.error('Error fetching Megaliga champion:', error);
            return null;
        }),
        getCachedGrandPrixChampion().catch(error => {
            console.error('Error fetching Grand Prix champion:', error);
            return null;
        })
    ]);

    return { megaliga, grandPrix };
}

async function getRoundResults(
    roundNumber: number
): Promise<TrybunaResultGroupType[] | null> {
    const ligueGroups = await LigueGroupsModel.find()
        .select('groupName')
        .sort({ groupName: 1 })
        .lean()
        .exec();

    const results = await Promise.all(
        ligueGroups.map(async group => {
            const id = group._id.toString();
            const schedules = await ScheduleModel.getScheduleByRound(
                roundNumber,
                id
            );
            return {
                id,
                name: group.groupName,
                matches: mapMatchResults(schedules)
            };
        })
    );

    const groups: TrybunaResultGroupType[] = [];
    let matchCount = 0;
    for (const { id, name, matches } of results) {
        if (matches.length) {
            groups.push({ id, name, matches });
            matchCount += matches.length;
        }
    }

    return matchCount >= MIN_REGULAR_SEASON_MATCH_COUNT ? groups : null;
}

async function getPlayoffRoundResults(
    roundNumber: number
): Promise<TrybunaResultGroupType[] | null> {
    const schedules =
        await SchedulePlayoffModel.getScheduleByRound(roundNumber);
    if (schedules.length !== PLAYOFF_MATCH_COUNT) {
        return null;
    }

    const groups: TrybunaResultGroupType[] = [];
    for (const stage of PLAYOFF_STAGES) {
        const matches = mapMatchResults(
            schedules.filter(match => match.stage === stage)
        );
        if (matches.length) {
            groups.push({ id: stage, name: stage, matches });
        }
    }

    return groups;
}

async function getCachedLatestResultsRound(): Promise<TrybunaLatestResultsRoundReturnType | null> {
    'use cache';

    cacheLife('days');
    cacheTag(CACHE_TAGS.publicData, CACHE_TAGS.season);
    await dbClient.connect();

    const season = await SeasonOpsModel.findOne({ isCurrentSeason: true })
        .select(
            'name numberOfGroups showGroupNames isScoreCalculatded isScoreCalculatdedPlayoff firstPublishedAt'
        )
        .lean()
        .exec();
    if (!season) {
        return null;
    }

    const latestRound = getLatestPublishedRound(season);
    if (!latestRound) {
        return null;
    }

    return {
        seasonId: season._id.toString(),
        seasonName: season.name,
        stage: latestRound.stage,
        roundNumber: latestRound.roundNumber,
        showGroupNames: season.showGroupNames ?? false
    };
}

export async function getLatestResultsRound(): Promise<TrybunaLatestResultsRoundReturnType | null> {
    try {
        return await getCachedLatestResultsRound();
    } catch (error) {
        console.error('Error fetching latest results round:', error);
        return null;
    }
}

async function getCachedLatestResults(): Promise<TrybunaResultsReturnType | null> {
    'use cache';

    cacheLife('days');
    cacheTag(
        CACHE_TAGS.publicData,
        CACHE_TAGS.season,
        CACHE_TAGS.regularSeasonSchedule,
        CACHE_TAGS.playoffSchedule,
        CACHE_TAGS.teams,
        CACHE_TAGS.groups
    );

    const round = await getCachedLatestResultsRound();
    if (!round) {
        return null;
    }

    await dbClient.connect();
    const groups =
        round.stage === 'regularSeason'
            ? await getRoundResults(round.roundNumber)
            : await getPlayoffRoundResults(round.roundNumber);
    if (!groups) {
        return null;
    }

    return { ...round, groups };
}

export async function getLatestResults(): Promise<TrybunaResultsReturnType | null> {
    try {
        return await getCachedLatestResults();
    } catch (error) {
        console.error('Error fetching latest results:', error);
        return null;
    }
}

async function getCachedDraftOrder(
    group: TrybunaDraftOrderReturnType['group']
): Promise<TrybunaDraftOrderReturnType['rows']> {
    'use cache';

    cacheLife('days');
    cacheTag(CACHE_TAGS.publicData, CACHE_TAGS.draftOrder, CACHE_TAGS.teams);
    await dbClient.connect();

    switch (group) {
        case 'dolce':
            return DraftOrderDolceModel.getDraftOrder();
        case 'gabbana':
            return DraftOrderGabbanaModel.getDraftOrder();
        case 'playoff':
            return DraftOrderPlayoffModel.getDraftOrder();
    }
}

async function getCachedDraftOps(): Promise<TrybunaDraftOpsReturnType> {
    'use cache';

    cacheLife('minutes');
    cacheTag(CACHE_TAGS.publicData, CACHE_TAGS.draftOps);
    await dbClient.connect();
    const config = await DraftOpsModel.getDraftConfig();

    if (config?.draftWindowOpen) {
        return 'regularSeason';
    }
    if (config?.playoffDraftWindowOpen) {
        return 'playoff';
    }
    return null;
}

export async function getDraftOps(): Promise<TrybunaDraftOpsReturnType> {
    try {
        return await getCachedDraftOps();
    } catch (error) {
        console.error('Error fetching draft config:', error);
        return null;
    }
}

export async function getDraftOrder(
    draftOps?: TrybunaDraftOpsReturnType
): Promise<TrybunaDraftOrderReturnType[]> {
    const currentDraftOps =
        draftOps === undefined ? await getDraftOps() : draftOps;
    const groups: TrybunaDraftOrderReturnType['group'][] = [];

    if (currentDraftOps === 'regularSeason') {
        groups.push('dolce', 'gabbana');
    } else if (currentDraftOps === 'playoff') {
        groups.push('playoff');
    }

    const orders = await Promise.all(
        groups.map(async group => {
            const rows = await getCachedDraftOrder(group).catch(error => {
                console.error(`Error fetching ${group} draft order:`, error);
                return null;
            });
            return rows?.length ? [{ group, rows }] : [];
        })
    );

    return orders.flat();
}

async function getCachedMegaligaChampionHistory(): Promise<
    ChampionsHistoryDtoType[]
> {
    'use cache';

    cacheLife('halfYear');
    cacheTag(
        CACHE_TAGS.publicData,
        CACHE_TAGS.championHistory,
        CACHE_TAGS.historyTeams,
        CACHE_TAGS.season
    );
    await dbClient.connect();
    const history = await HistoryChampionModel.getChampionsHistory();
    return history.sort((first, second) => {
        return (
            second.seasonName.localeCompare(first.seasonName) ||
            first.teamName.localeCompare(second.teamName) ||
            first.logoUrl.localeCompare(second.logoUrl)
        );
    });
}

async function getCachedGrandPrixChampionHistory(): Promise<
    ChampionsHistoryGrandPrixDtoType[]
> {
    'use cache';

    cacheLife('halfYear');
    cacheTag(
        CACHE_TAGS.publicData,
        CACHE_TAGS.championHistory,
        CACHE_TAGS.historyTeams,
        CACHE_TAGS.season
    );
    await dbClient.connect();
    const history = await HistoryGrandPrixChampionModel.getChampionsHistory();
    return history.sort((first, second) => {
        return (
            second.seasonName.localeCompare(first.seasonName) ||
            first.coachName.localeCompare(second.coachName)
        );
    });
}

export async function getChampionHistory(): Promise<TrybunaChampionHistoryReturnType> {
    const [megaliga, grandPrix] = await Promise.all([
        getCachedMegaligaChampionHistory().catch(error => {
            console.error('Error fetching Megaliga champion history:', error);
            return null;
        }),
        getCachedGrandPrixChampionHistory().catch(error => {
            console.error('Error fetching Grand Prix champion history:', error);
            return null;
        })
    ]);

    return { megaliga, grandPrix };
}
