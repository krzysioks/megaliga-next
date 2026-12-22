import type { ReactNode } from 'react';

export interface MatchNavigationProviderProps {
    children: ReactNode;
}

export interface MatchNavigationTargetType {
    href: string;
    matchup: string;
}

export interface MatchNavigationContextType {
    pendingMatch: MatchNavigationTargetType | null;
    setPendingMatch: (match: MatchNavigationTargetType) => void;
}
