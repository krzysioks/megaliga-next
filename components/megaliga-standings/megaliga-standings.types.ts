import type { TabelaStandingsRowType } from '@/services/tabela/tabela.types';

export type MegaligaStandingsColumnKeyType = Exclude<
    keyof TabelaStandingsRowType,
    'userId'
>;

export interface MegaligaStandingsProps {
    rows: readonly TabelaStandingsRowType[];
}
