import type { TrybunaDraftOrderSkeletonProps } from '@/components/trybuna-draft-order/trybuna-draft-order.types';

import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/utils/utils';

export default function TrybunaDraftOrderSkeleton(
    props: TrybunaDraftOrderSkeletonProps
) {
    const { draftOps } = props;

    if (!draftOps) {
        return null;
    }

    const groups =
        draftOps === 'regularSeason' ? ['dolce', 'gabbana'] : ['playoff'];

    return (
        <div aria-hidden="true" className="flex flex-col gap-3 lg:gap-6">
            <Skeleton className="h-6 w-40 self-center lg:h-7" />
            <div
                className={cn(
                    'grid gap-3 lg:gap-6',
                    groups.length > 1 && 'lg:grid-cols-2'
                )}
            >
                {groups.map(group => {
                    return (
                        <div
                            key={group}
                            className="flex min-w-0 flex-col gap-3 rounded-xl bg-panel-surface px-2 py-4 lg:gap-4 lg:p-6"
                        >
                            <Skeleton className="h-6 w-32 lg:h-7" />
                            <div
                                className={cn(
                                    group === 'playoff' &&
                                        'mx-auto w-full max-w-md'
                                )}
                            >
                                <Skeleton className="h-10 w-full" />
                                <Skeleton className="h-80 w-full lg:h-[65rem]" />
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
}
