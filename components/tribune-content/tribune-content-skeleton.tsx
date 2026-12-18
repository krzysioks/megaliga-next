import type { TribuneContentSkeletonProps } from '@/components/tribune-content/tribune-content.types';

import { TribuneChampionHistorySkeleton } from '@/components/tribune-champion-history';
import { TribuneDraftOrderSkeleton } from '@/components/tribune-draft-order';
import { TribuneResultsSkeleton } from '@/components/tribune-results';

export default function TribuneContentSkeleton(
    props: TribuneContentSkeletonProps
) {
    const { draftOps, resultsStage, history } = props;

    return (
        <div className="flex min-w-0 flex-col gap-6 lg:gap-8">
            {resultsStage && <TribuneResultsSkeleton stage={resultsStage} />}
            <TribuneDraftOrderSkeleton draftOps={draftOps} />
            <TribuneChampionHistorySkeleton history={history} />
        </div>
    );
}
