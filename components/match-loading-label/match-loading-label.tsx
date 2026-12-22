'use client';

import type { MatchLoadingLabelProps } from '@/components/match-loading-label/match-loading-label.types';

import { useContext } from 'react';

import { PageHeading } from '@/components/page-heading';
import { Skeleton } from '@/components/ui/skeleton';
import { MatchNavigationContext } from '@/providers/match-navigation-provider/match-navigation-provider.context';

export default function MatchLoadingLabel(props: MatchLoadingLabelProps) {
    const { href, headingClassName } = props;
    const navigation = useContext(MatchNavigationContext);
    const pendingMatch = navigation?.pendingMatch;
    const matchup = pendingMatch?.href === href ? pendingMatch.matchup : null;

    if (!headingClassName || matchup === '') {
        return matchup;
    }

    return matchup ? (
        <PageHeading level={2} className={headingClassName}>
            {matchup}
        </PageHeading>
    ) : (
        <div className={headingClassName}>
            <Skeleton className="h-6 w-56 max-w-full" />
        </div>
    );
}
