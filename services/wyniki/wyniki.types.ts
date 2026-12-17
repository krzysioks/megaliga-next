import type { MegaligaScoresCmsType } from '@/db/models/cms/megaliga-scores-cms';
import type { ScheduleByRoundReturnType } from '@/db/models/games/schedule';

export interface WynikiRoundParamsType {
    roundNumber: number;
    seasonStage: Extract<
        MegaligaScoresCmsType['seasonStage'],
        'regularSeason' | 'playoff'
    >;
}

export interface WynikiMatchType extends Pick<
    ScheduleByRoundReturnType,
    'userOne' | 'userTwo'
> {
    id: string;
    userOneScore: number | null;
    userTwoScore: number | null;
}

export interface WynikiRoundType {
    cmsContent: MegaligaScoresCmsType['content'] | null;
    matches: WynikiMatchType[];
}
