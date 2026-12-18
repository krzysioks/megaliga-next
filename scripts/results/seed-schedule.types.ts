import type { MegaligaScoresCmsType } from '@/db/models/cms/megaliga-scores-cms';

export interface SeedScheduleType {
    id: string;
    label: string;
    roundNumber: MegaligaScoresCmsType['roundNumber'];
    seasonStage: MegaligaScoresCmsType['seasonStage'];
    lines: string[];
}
