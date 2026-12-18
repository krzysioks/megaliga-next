import type { MegaligaScoresCmsType } from '@/db/models/cms/megaliga-scores-cms';
import type { ScheduleByRoundReturnType } from '@/db/models/games/schedule';

export interface RoundResultsParamsType {
    roundNumber: number;
    seasonStage: Extract<
        MegaligaScoresCmsType['seasonStage'],
        'regularSeason' | 'playoff'
    >;
}

export interface RoundResultsMatchType extends Pick<
    ScheduleByRoundReturnType,
    'userOne' | 'userTwo'
> {
    id: string;
    userOneScore: number | null;
    userTwoScore: number | null;
}

export interface RoundResultsType {
    cmsContent: MegaligaScoresCmsType['content'] | null;
    matches: RoundResultsMatchType[];
}
