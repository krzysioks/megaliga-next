import type { TrybunaContentSkeletonProps } from '@/components/trybuna-content/trybuna-content.types';

import { TrybunaChampionHistorySkeleton } from '@/components/trybuna-champion-history';
import { TrybunaDraftOrderSkeleton } from '@/components/trybuna-draft-order';
import { TrybunaResultsSkeleton } from '@/components/trybuna-results';

export default function TrybunaContentSkeleton(
    props: TrybunaContentSkeletonProps
) {
    const { draftOps, resultsStage, history } = props;

    return (
        <div className="flex min-w-0 flex-col gap-6 lg:gap-8">
            {resultsStage && <TrybunaResultsSkeleton stage={resultsStage} />}
            <TrybunaDraftOrderSkeleton draftOps={draftOps} />
            <TrybunaChampionHistorySkeleton history={history} />
        </div>
    );
}
