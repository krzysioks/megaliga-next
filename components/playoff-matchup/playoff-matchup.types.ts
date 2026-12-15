import type { TabelaPlayoffMatchupType } from '@/services/tabela/tabela.types';

export interface PlayoffMatchupProps {
    className: string;
    hideTitleOnMobile?: boolean;
    matchup: TabelaPlayoffMatchupType | null;
    title: string;
}
