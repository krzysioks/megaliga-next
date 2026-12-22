import type { MatchResultsProps } from '@/components/match-results/match-results.types';

import { MatchResultLink } from '@/components/match-result-link';
import { MATCH_RESULTS_LAYOUT } from '@/components/match-results/match-results.constants';
import { TeamIdentity } from '@/components/team-identity';
import {
    Table,
    TableBody,
    TableCaption,
    TableCell,
    TableHead,
    TableHeader,
    TableRow
} from '@/components/ui/table';
import { cn, formatMatchupLabel } from '@/utils/utils';
import { MATCHUP_FALLBACK_LABEL } from '@/utils/utils.constants';

export default function MatchResults(props: MatchResultsProps) {
    const { label, matches } = props;
    const scoreClassName = `${MATCH_RESULTS_LAYOUT.scoreCard} font-semibold tabular-nums`;

    return (
        <Table className={MATCH_RESULTS_LAYOUT.table}>
            <TableCaption className="sr-only">{label}</TableCaption>
            <colgroup>
                <col />
                <col className={MATCH_RESULTS_LAYOUT.scoreColumn} />
                <col />
            </colgroup>
            <TableHeader className="sr-only">
                <TableRow>
                    <TableHead scope="col">Gospodarze</TableHead>
                    <TableHead scope="col">Wynik</TableHead>
                    <TableHead scope="col">Goście</TableHead>
                </TableRow>
            </TableHeader>
            <TableBody>
                {matches.map(match => {
                    const rowClassName = cn(
                        MATCH_RESULTS_LAYOUT.row,
                        match.href && 'relative isolate'
                    );
                    const score = `${match.userOneScore ?? '—'} : ${match.userTwoScore ?? '—'}`;
                    const matchup = formatMatchupLabel({
                        homeTeamName: match.userOne.teamName,
                        awayTeamName: match.userTwo.teamName
                    });

                    return (
                        <TableRow key={match.id} className={rowClassName}>
                            <TableCell
                                className={MATCH_RESULTS_LAYOUT.teamCell}
                            >
                                <TeamIdentity
                                    {...match.userOne}
                                    layout="home"
                                />
                            </TableCell>
                            <TableCell
                                className={MATCH_RESULTS_LAYOUT.scoreCell}
                            >
                                {match.href ? (
                                    <MatchResultLink
                                        href={match.href}
                                        matchup={matchup}
                                        accessibleLabel={`${matchup || MATCHUP_FALLBACK_LABEL}, wynik ${score}`}
                                        className={`${scoreClassName} after:absolute after:inset-0 after:z-10 after:rounded-md focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:-outline-offset-2 focus-visible:after:outline-ring`}
                                        score={score}
                                    />
                                ) : (
                                    <span className={scoreClassName}>
                                        {score}
                                    </span>
                                )}
                            </TableCell>
                            <TableCell
                                className={MATCH_RESULTS_LAYOUT.teamCell}
                            >
                                <TeamIdentity
                                    {...match.userTwo}
                                    layout="away"
                                />
                            </TableCell>
                        </TableRow>
                    );
                })}
            </TableBody>
        </Table>
    );
}
