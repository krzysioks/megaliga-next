import 'server-only';

import { Suspense } from 'react';

import ZasadyContentDataFetcher from '@/components/zasady-content/zasady-content-data-fetcher';

export default function ZasadyContentSuspense() {
    return (
        <Suspense fallback={null}>
            <ZasadyContentDataFetcher />
        </Suspense>
    );
}
