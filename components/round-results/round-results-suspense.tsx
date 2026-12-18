import 'server-only';

import type { RoundResultsRequestProps } from '@/components/round-results/round-results.types';

import { Suspense } from 'react';

import RoundResultsDataFetcher from '@/components/round-results/round-results-data-fetcher';

export default function RoundResultsSuspense(props: RoundResultsRequestProps) {
    return (
        <Suspense fallback={null}>
            <RoundResultsDataFetcher {...props} />
        </Suspense>
    );
}
