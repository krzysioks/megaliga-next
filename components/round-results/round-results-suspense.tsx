import 'server-only';

import type { RoundResultsRequestProps } from '@/components/round-results/round-results.types';

import { Suspense } from 'react';

import RoundResultsDataFetcher from '@/components/round-results/round-results-data-fetcher';
import RoundResultsSkeleton from '@/components/round-results/round-results-skeleton';

export default function RoundResultsSuspense(props: RoundResultsRequestProps) {
    const { seasonStage } = props;

    return (
        <Suspense fallback={<RoundResultsSkeleton seasonStage={seasonStage} />}>
            <RoundResultsDataFetcher {...props} />
        </Suspense>
    );
}
