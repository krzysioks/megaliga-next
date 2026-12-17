import 'server-only';

import type { WynikiRoundRequestProps } from '@/components/wyniki-round/wyniki-round.types';

import { Suspense } from 'react';

import WynikiRoundDataFetcher from '@/components/wyniki-round/wyniki-round-data-fetcher';
import WynikiRoundSkeleton from '@/components/wyniki-round/wyniki-round-skeleton';

export default function WynikiRoundSuspense(props: WynikiRoundRequestProps) {
    const { seasonStage } = props;

    return (
        <Suspense fallback={<WynikiRoundSkeleton seasonStage={seasonStage} />}>
            <WynikiRoundDataFetcher {...props} />
        </Suspense>
    );
}
