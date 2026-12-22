import 'server-only';

import type { MatchScoreDetailsRequestProps } from '@/components/match-score-details/match-score-details.types';

import { Suspense } from 'react';

import MatchScoreDetailsDataFetcher from '@/components/match-score-details/match-score-details-data-fetcher';
import MatchScoreDetailsSkeleton from '@/components/match-score-details/match-score-details-skeleton';

export default function MatchScoreDetailsSuspense(
    props: MatchScoreDetailsRequestProps
) {
    return (
        <Suspense fallback={<MatchScoreDetailsSkeleton {...props} />}>
            <MatchScoreDetailsDataFetcher {...props} />
        </Suspense>
    );
}
