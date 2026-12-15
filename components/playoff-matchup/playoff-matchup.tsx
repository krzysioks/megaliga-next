import type { PlayoffMatchupProps } from '@/components/playoff-matchup/playoff-matchup.types';

import {
    PLAYOFF_MATCHUP_SCORE_COLUMNS,
    PLAYOFF_MATCHUP_TEAM_SLOTS
} from '@/components/playoff-matchup/playoff-matchup.constants';
import { Skeleton } from '@/components/ui/skeleton';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow
} from '@/components/ui/table';
import { cn } from '@/utils/utils';

export default function PlayoffMatchup(props: PlayoffMatchupProps) {
    const { className, matchup, title } = props;

    return (
        <div
            className={cn(
                'w-full min-w-0 max-w-sm rounded-xl bg-panel-surface px-3 py-0.5 sm:px-5 lg:px-4 xl:px-5',
                className
            )}
        >
            <Table
                aria-label={title}
                className="table-fixed text-sm text-primary"
            >
                <colgroup>
                    <col className="w-7" />
                    <col />
                    {PLAYOFF_MATCHUP_SCORE_COLUMNS.map(column => {
                        return <col key={column.id} className="w-10" />;
                    })}
                </colgroup>
                <TableHeader className="sr-only">
                    <TableRow>
                        <TableHead scope="col">Rozstawienie</TableHead>
                        <TableHead scope="col">Drużyna</TableHead>
                        {PLAYOFF_MATCHUP_SCORE_COLUMNS.map(column => {
                            return (
                                <TableHead key={column.id} scope="col">
                                    {column.label}
                                </TableHead>
                            );
                        })}
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {PLAYOFF_MATCHUP_TEAM_SLOTS.map(slot => {
                        const team = matchup?.[slot];
                        const isWinner = matchup?.winner === slot;
                        const isLosingTeam =
                            Boolean(matchup?.winner) && !isWinner;

                        return (
                            <TableRow
                                key={slot}
                                className={cn(
                                    'h-10 border-white/35 hover:bg-transparent',
                                    isWinner && 'font-semibold',
                                    isLosingTeam && 'text-neutral-400'
                                )}
                            >
                                <TableCell className="px-0 text-xs tabular-nums">
                                    {team ? (
                                        team.seed
                                    ) : (
                                        <Skeleton className="h-3 w-3" />
                                    )}
                                </TableCell>
                                <TableHead
                                    className={cn(
                                        'h-auto wrap-anywhere px-0 py-2 font-normal whitespace-normal text-inherit',
                                        isWinner && 'font-bold'
                                    )}
                                    scope="row"
                                >
                                    {team ? (
                                        team.teamName
                                    ) : (
                                        <Skeleton className="h-3 w-2/3" />
                                    )}
                                    {isWinner && (
                                        <span className="sr-only">
                                            {' '}
                                            Zwycięzca
                                        </span>
                                    )}
                                </TableHead>
                                {PLAYOFF_MATCHUP_SCORE_COLUMNS.map(column => {
                                    return (
                                        <TableCell
                                            key={column.id}
                                            className={cn(
                                                'pr-0 pl-1 text-right tabular-nums',
                                                column.id === 'totalScore' &&
                                                    'font-bold'
                                            )}
                                        >
                                            {team ? (
                                                team[column.id]
                                            ) : (
                                                <Skeleton className="ml-auto h-3 w-6" />
                                            )}
                                        </TableCell>
                                    );
                                })}
                            </TableRow>
                        );
                    })}
                </TableBody>
            </Table>
        </div>
    );
}
