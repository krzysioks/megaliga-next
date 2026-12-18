import type { StandingsRowType } from '@/services/standings/standings.types';

export type MegaligaStandingsColumnKeyType = Exclude<
    keyof StandingsRowType,
    'userId'
>;

export interface MegaligaStandingsProps {
    rows: readonly StandingsRowType[];
}
