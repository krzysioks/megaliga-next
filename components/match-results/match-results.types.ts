import type { TeamIdentityProps } from '@/components/team-identity/team-identity.types';

type MatchTeam = Pick<TeamIdentityProps, 'teamName' | 'logoUrl'>;

export interface MatchResult {
    id: string;
    href?: string;
    userOne: MatchTeam;
    userTwo: MatchTeam;
    userOneScore: number | null;
    userTwoScore: number | null;
}

export interface MatchResultsProps {
    label: string;
    matches: readonly MatchResult[];
}

export interface MatchResultsSkeletonProps {
    rowCount: number;
}
