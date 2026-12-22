import type { MatchNavigationTargetType } from '@/providers/match-navigation-provider/match-navigation-provider.types';

export interface MatchResultLinkProps extends MatchNavigationTargetType {
    accessibleLabel: string;
    className: string;
    score: string;
}
