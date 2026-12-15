import 'server-only';

import { Suspense } from 'react';

import MegaligaStandingsDataFetcher from '@/components/megaliga-standings/megaliga-standings-data-fetcher';
import MegaligaStandingsSkeleton from '@/components/megaliga-standings/megaliga-standings-skeleton';

export default function MegaligaStandingsSuspense() {
    return (
        <Suspense fallback={<MegaligaStandingsSkeleton />}>
            <MegaligaStandingsDataFetcher />
        </Suspense>
    );
}
