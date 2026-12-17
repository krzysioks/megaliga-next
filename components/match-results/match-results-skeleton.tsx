import type { MatchResultsSkeletonProps } from '@/components/match-results/match-results.types';

import { MATCH_RESULTS_LAYOUT } from '@/components/match-results/match-results.constants';
import { Skeleton } from '@/components/ui/skeleton';
import { Table, TableBody, TableCell, TableRow } from '@/components/ui/table';

export default function MatchResultsSkeleton(props: MatchResultsSkeletonProps) {
    const { rowCount } = props;

    return (
        <Table aria-hidden="true" className={MATCH_RESULTS_LAYOUT.table}>
            <colgroup>
                <col />
                <col className={MATCH_RESULTS_LAYOUT.scoreColumn} />
                <col />
            </colgroup>
            <TableBody>
                {Array.from({ length: rowCount }, (_, index) => {
                    return (
                        <TableRow
                            key={index}
                            className={MATCH_RESULTS_LAYOUT.row}
                        >
                            <TableCell
                                className={MATCH_RESULTS_LAYOUT.teamCell}
                            >
                                <div className="flex min-h-8 items-center gap-1.5 rounded-md bg-panel-surface sm:min-h-9 sm:gap-2">
                                    <Skeleton className="w-7 shrink-0 self-stretch rounded-r-none sm:w-10" />
                                    <Skeleton className="h-3 w-1/2" />
                                </div>
                            </TableCell>
                            <TableCell
                                className={MATCH_RESULTS_LAYOUT.scoreCell}
                            >
                                <div className={MATCH_RESULTS_LAYOUT.scoreCard}>
                                    <Skeleton className="h-3 w-1/2" />
                                </div>
                            </TableCell>
                            <TableCell
                                className={MATCH_RESULTS_LAYOUT.teamCell}
                            >
                                <div className="flex min-h-8 flex-row-reverse items-center gap-1.5 rounded-md bg-panel-surface sm:min-h-9 sm:gap-2">
                                    <Skeleton className="w-7 shrink-0 self-stretch rounded-l-none sm:w-10" />
                                    <Skeleton className="h-3 w-1/2" />
                                </div>
                            </TableCell>
                        </TableRow>
                    );
                })}
            </TableBody>
        </Table>
    );
}
