import type { ReactNode } from 'react';

export interface MatchScoreRoundProps {
    roundLabel: string;
    roundHref: string;
}

export interface MatchScoreDetailsRequestProps extends MatchScoreRoundProps {
    roundNumber: number;
    seasonStage: 'regularSeason' | 'playoff';
    scheduleId: string;
}

export interface MatchScoreDetailsProps extends MatchScoreRoundProps {
    matchup?: string;
    children?: ReactNode;
    loading?: boolean;
}
