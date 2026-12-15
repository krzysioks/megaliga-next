import type { TabelaPlayoffMatchupType } from '@/services/tabela/tabela.types';

export interface PlayoffMatchupProps {
    className: string;
    matchup: TabelaPlayoffMatchupType | null;
    title: string;
}
