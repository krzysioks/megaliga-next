import 'server-only';

import type { MatchScoreDetailsRequestProps } from '@/components/match-score-details/match-score-details.types';

import { Suspense } from 'react';

import MatchScoreDetailsDataFetcher from '@/components/match-score-details/match-score-details-data-fetcher';
import MatchScoreDetailsSkeleton from '@/components/match-score-details/match-score-details-skeleton';

export default function MatchScoreDetailsSuspense(
    props: MatchScoreDetailsRequestProps
) {
    const { roundLabel, roundHref } = props;
    return (
        <Suspense
            fallback={
                <MatchScoreDetailsSkeleton
                    roundLabel={roundLabel}
                    roundHref={roundHref}
                />
            }
        >
            <MatchScoreDetailsDataFetcher {...props} />
        </Suspense>
    );
}
