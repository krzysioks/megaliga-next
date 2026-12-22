import type { ReactNode } from 'react';

export interface MatchScoreRoundProps {
    roundLabel: string;
    roundHref: string;
}

export interface MatchScoreDetailsRequestProps extends MatchScoreRoundProps {
    roundNumber: number;
    seasonStage: 'regularSeason' | 'playoff';
    matchKey: string;
}

export interface MatchScoreDetailsProps extends MatchScoreRoundProps {
    matchup?: string;
    loadingMatchHref?: string;
    children?: ReactNode;
}
