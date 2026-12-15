import 'server-only';

import { Suspense } from 'react';

import PlayoffBracketDataFetcher from '@/components/playoff-bracket/playoff-bracket-data-fetcher';
import PlayoffBracketSkeleton from '@/components/playoff-bracket/playoff-bracket-skeleton';

export default function PlayoffBracketSuspense() {
    return (
        <Suspense fallback={<PlayoffBracketSkeleton />}>
            <PlayoffBracketDataFetcher />
        </Suspense>
    );
}
