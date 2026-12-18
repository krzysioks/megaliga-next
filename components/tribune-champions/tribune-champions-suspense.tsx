import 'server-only';

import { Suspense } from 'react';

import TribuneChampionsDataFetcher from '@/components/tribune-champions/tribune-champions-data-fetcher';
import TribuneChampionsSkeleton from '@/components/tribune-champions/tribune-champions-skeleton';

export default function TribuneChampionsSuspense() {
    return (
        <Suspense fallback={<TribuneChampionsSkeleton />}>
            <TribuneChampionsDataFetcher />
        </Suspense>
    );
}
