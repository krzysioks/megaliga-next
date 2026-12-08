import type { TrybunaResultsSkeletonProps } from '@/components/trybuna-results/trybuna-results.types';

import { RESULTS_SKELETON_ROW_COUNT } from '@/components/trybuna-results/trybuna-results.constants';
import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/utils/utils';

export default function TrybunaResultsSkeleton(
    props: TrybunaResultsSkeletonProps
) {
    const { stage, layout = 'fullWidth' } = props;
    return (
        <div
            aria-hidden="true"
            className="flex min-w-0 flex-col gap-3 rounded-xl bg-panel-surface px-2 py-4 lg:gap-4 lg:p-6"
        >
            <Skeleton className="h-6 w-40 lg:h-7" />
            <div
                className={cn(
                    layout === 'centered' && 'mx-auto w-full max-w-[550px]'
                )}
            >
                {Array.from(
                    { length: RESULTS_SKELETON_ROW_COUNT[stage] },
                    (_, index) => {
                        return (
                            <div
                                key={index}
                                className="grid grid-cols-[minmax(0,1fr)_4rem_minmax(0,1fr)] py-2 sm:grid-cols-[minmax(0,1fr)_6rem_minmax(0,1fr)] [&>*]:mx-0.5 [&>*]:h-8 sm:[&>*]:mx-2 sm:[&>*]:h-9"
                            >
                                <Skeleton />
                                <Skeleton />
                                <Skeleton />
                            </div>
                        );
                    }
                )}
            </div>
        </div>
    );
}
