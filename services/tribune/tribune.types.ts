import type ChampionModel from '@/db/models/champion';
import type ChampionGrandPrixModel from '@/db/models/champion-grand-prix';
import type { DraftOrderDtoType } from '@/db/models/draft/draft-order-playoff';
import type { ScheduleByRoundReturnType } from '@/db/models/games/schedule';
import type { SchedulePlayoffByRoundDtoType } from '@/db/models/games/schedule-playoff';
import type { ChampionsHistoryDtoType } from '@/db/models/history/history-champion';
import type { ChampionsHistoryGrandPrixDtoType } from '@/db/models/history/history-grand-prix-champion';
import type { stageEnumSchema } from '@/db/models/schema.types';
import type { SeasonOpsType } from '@/db/models/season-ops';
import type { z } from 'zod';

export interface TribuneChampionsReturnType {
    megaliga: Awaited<ReturnType<typeof ChampionModel.getChampion>> | null;
    grandPrix: Awaited<
        ReturnType<typeof ChampionGrandPrixModel.getChampion>
    > | null;
}

export type TribunePlayoffStageType = SchedulePlayoffByRoundDtoType['stage'];

export interface TribuneMatchType extends Pick<
    ScheduleByRoundReturnType,
    'userOne' | 'userTwo'
> {
    id: string;
    userOneScore: number | null;
    userTwoScore: number | null;
}

export type TribuneMatchSourceType = Omit<
    ScheduleByRoundReturnType,
    'ligueGroupsId' | 'roundNumber'
>;

export interface TribuneResultGroupType {
    id: string;
    name: string;
    matches: TribuneMatchType[];
}

export interface TribuneResultsReturnType {
    seasonId: string;
    seasonName: string;
    stage: Extract<
        z.infer<typeof stageEnumSchema>,
        'regularSeason' | 'playoff'
    >;
    roundNumber: number;
    showGroupNames: boolean;
    groups: TribuneResultGroupType[];
}

export type TribuneLatestResultsRoundReturnType = Omit<
    TribuneResultsReturnType,
    'groups'
>;

export interface PublishedRoundType extends Pick<
    TribuneResultsReturnType,
    'stage' | 'roundNumber'
> {
    publishedAt: Date;
}

export type GetLatestPublishedRoundParamsType = Pick<
    SeasonOpsType,
    'isScoreCalculatded' | 'isScoreCalculatdedPlayoff' | 'firstPublishedAt'
>;

export interface TribuneDraftOrderReturnType {
    group: 'dolce' | 'gabbana' | 'playoff';
    rows: DraftOrderDtoType[];
}

export type TribuneDraftOpsReturnType =
    TribuneResultsReturnType['stage'] | null;

export interface TribuneChampionHistoryReturnType {
    megaliga: ChampionsHistoryDtoType[] | null;
    grandPrix: ChampionsHistoryGrandPrixDtoType[] | null;
}
