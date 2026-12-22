import type { MegaligaTableProps } from '@/components/megaliga-table/megaliga-table.types';
import type { CALCULATION_HEAT_KEYS } from '@/db/db.constants';

export type MatchScoreHeatKeyType = (typeof CALCULATION_HEAT_KEYS)[number];
export type MatchScoreColumnKeyType =
    MatchScoreHeatKeyType | 'name' | 'setPlay' | 'comment';

export interface MatchScoreTeamProps {
    side: 'home' | 'away';
    teamName?: string;
    score?: number;
    setPlayDescriptions?: string;
    loading?: boolean;
    rows: MegaligaTableProps<MatchScoreColumnKeyType>['rows'];
}
