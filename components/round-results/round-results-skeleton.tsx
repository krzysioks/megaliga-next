import type { RoundResultsSkeletonProps } from '@/components/round-results/round-results.types';

import { ContentPanel } from '@/components/content-panel';
import { MatchResultsSkeleton } from '@/components/match-results';
import { Skeleton } from '@/components/ui/skeleton';
import {
    MIN_REGULAR_SEASON_MATCH_COUNT,
    PLAYOFF_MATCH_COUNT
} from '@/db/db.constants';

export default function RoundResultsSkeleton(props: RoundResultsSkeletonProps) {
    const { seasonStage } = props;
    const rowCount =
        seasonStage === 'regularSeason'
            ? MIN_REGULAR_SEASON_MATCH_COUNT
            : PLAYOFF_MATCH_COUNT;

    return (
        <div
            aria-hidden="true"
            className="mx-auto flex w-full max-w-xl flex-col gap-6 lg:gap-8"
        >
            <div className="h-58 space-y-3 rounded-xl bg-panel-surface p-4 lg:h-42 lg:p-6">
                <Skeleton className="h-3 w-1/2" />
                <Skeleton className="h-3 w-5/6" />
                <Skeleton className="h-3 w-4/5" />
                <Skeleton className="h-3 w-3/4" />
                <Skeleton className="h-3 w-5/6" />
            </div>
            <ContentPanel compact>
                <MatchResultsSkeleton rowCount={rowCount} />
            </ContentPanel>
        </div>
    );
}
