import type { StandingsPlayoffMatchupType } from '@/services/standings/standings.types';

export interface PlayoffMatchupProps {
    className: string;
    matchup: StandingsPlayoffMatchupType | null;
    title: string;
}
