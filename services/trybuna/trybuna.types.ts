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

export interface TrybunaChampionsReturnType {
    megaliga: Awaited<ReturnType<typeof ChampionModel.getChampion>> | null;
    grandPrix: Awaited<
        ReturnType<typeof ChampionGrandPrixModel.getChampion>
    > | null;
}

export type TrybunaPlayoffStageType = SchedulePlayoffByRoundDtoType['stage'];

export interface TrybunaMatchType extends Pick<
    ScheduleByRoundReturnType,
    'userOne' | 'userTwo'
> {
    id: string;
    userOneScore: number | null;
    userTwoScore: number | null;
}

export type TrybunaMatchSourceType = Omit<
    ScheduleByRoundReturnType,
    'ligueGroupsId' | 'roundNumber'
>;

export interface TrybunaResultGroupType {
    id: string;
    name: string;
    matches: TrybunaMatchType[];
}

export interface TrybunaResultsReturnType {
    seasonId: string;
    seasonName: string;
    stage: Extract<
        z.infer<typeof stageEnumSchema>,
        'regularSeason' | 'playoff'
    >;
    roundNumber: number;
    showGroupNames: boolean;
    groups: TrybunaResultGroupType[];
}

export type TrybunaLatestResultsRoundReturnType = Omit<
    TrybunaResultsReturnType,
    'groups'
>;

export interface PublishedRoundType extends Pick<
    TrybunaResultsReturnType,
    'stage' | 'roundNumber'
> {
    publishedAt: Date;
}

export type GetLatestPublishedRoundParamsType = Pick<
    SeasonOpsType,
    'isScoreCalculatded' | 'isScoreCalculatdedPlayoff' | 'firstPublishedAt'
>;

export interface TrybunaDraftOrderReturnType {
    group: 'dolce' | 'gabbana' | 'playoff';
    rows: DraftOrderDtoType[];
}

export type TrybunaDraftOpsReturnType =
    TrybunaResultsReturnType['stage'] | null;

export interface TrybunaChampionHistoryReturnType {
    megaliga: ChampionsHistoryDtoType[] | null;
    grandPrix: ChampionsHistoryGrandPrixDtoType[] | null;
}
