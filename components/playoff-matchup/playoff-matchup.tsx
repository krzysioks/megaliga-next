import type { PlayoffMatchupProps } from '@/components/playoff-matchup/playoff-matchup.types';

import { ContentPanel } from '@/components/content-panel';
import {
    PLAYOFF_MATCHUP_MISSING_SCORE,
    PLAYOFF_MATCHUP_TEAM_SLOTS
} from '@/components/playoff-matchup/playoff-matchup.constants';
import { TeamIdentity } from '@/components/team-identity';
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
    const { className, hideTitleOnMobile, matchup, title } = props;

    return (
        <ContentPanel
            className={className}
            compact
            title={title}
            titleClassName={hideTitleOnMobile ? 'hidden lg:block' : undefined}
        >
            <Table
                aria-label={title}
                className="table-fixed text-xs sm:text-sm"
            >
                <colgroup>
                    <col className="w-8" />
                    <col />
                    <col className="w-12 sm:w-16" />
                </colgroup>
                <TableHeader className="sr-only">
                    <TableRow>
                        <TableHead scope="col">Rozstawienie</TableHead>
                        <TableHead scope="col">Drużyna</TableHead>
                        <TableHead scope="col">Wynik</TableHead>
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
                                    'h-12 border-white/40 bg-black/30 text-white hover:bg-black/30 sm:h-13',
                                    isWinner &&
                                        'bg-secondary font-semibold text-secondary-foreground hover:bg-secondary',
                                    isLosingTeam && 'text-white/85'
                                )}
                            >
                                <TableCell className="px-1 text-center tabular-nums">
                                    {team ? (
                                        team.seed
                                    ) : (
                                        <Skeleton className="mx-auto h-3 w-3" />
                                    )}
                                </TableCell>
                                <TableHead
                                    className={cn(
                                        'h-auto px-0 py-1 whitespace-normal text-inherit',
                                        isWinner && 'font-bold'
                                    )}
                                    scope="row"
                                >
                                    {team ? (
                                        <TeamIdentity
                                            teamName={team.teamName}
                                            logoUrl={team.logoUrl}
                                            layout="home"
                                        />
                                    ) : (
                                        <div className="flex items-center gap-1.5 sm:gap-2">
                                            <Skeleton className="h-8 w-7 shrink-0 sm:h-9 sm:w-10" />
                                            <Skeleton className="h-3 w-2/3" />
                                        </div>
                                    )}
                                    {isWinner && (
                                        <span className="sr-only">
                                            {' '}
                                            Zwycięzca
                                        </span>
                                    )}
                                </TableHead>
                                <TableCell className="pr-3 pl-1 text-right tabular-nums">
                                    {team ? (
                                        (team.score ??
                                        PLAYOFF_MATCHUP_MISSING_SCORE)
                                    ) : (
                                        <Skeleton className="ml-auto h-3 w-6" />
                                    )}
                                </TableCell>
                            </TableRow>
                        );
                    })}
                </TableBody>
            </Table>
        </ContentPanel>
    );
}
