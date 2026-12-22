import type { ReactNode } from 'react';

export interface RootLayoutProps {
    readonly children: ReactNode;
}

export interface HistoryPageProps {
    params: Promise<{ year: string }>;
}

export interface StandingsPageProps {
    params: Promise<{ stage: string }>;
}

export interface ResultsRoundParamsType {
    stage: string;
    round: string;
}

export interface ResultsPageProps {
    params: Promise<ResultsRoundParamsType>;
}

export interface ResultsRoundLayoutProps {
    readonly children: ReactNode;
}

export interface ResultsMatchPageProps {
    params: Promise<ResultsRoundParamsType & { matchKey: string }>;
}
