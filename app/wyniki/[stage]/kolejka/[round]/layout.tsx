import type { ResultsRoundLayoutProps } from '@/types';

import { MatchNavigationProvider } from '@/providers/match-navigation-provider';

export default function ResultsRoundLayout(props: ResultsRoundLayoutProps) {
    const { children } = props;

    return <MatchNavigationProvider>{children}</MatchNavigationProvider>;
}
