import 'server-only';

import { Suspense } from 'react';

import TrybunaChampionsDataFetcher from '@/components/trybuna-champions/trybuna-champions-data-fetcher';
import TrybunaChampionsSkeleton from '@/components/trybuna-champions/trybuna-champions-skeleton';

export default function TrybunaChampionsSuspense() {
    return (
        <Suspense fallback={<TrybunaChampionsSkeleton />}>
            <TrybunaChampionsDataFetcher />
        </Suspense>
    );
}
