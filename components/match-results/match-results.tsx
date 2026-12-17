import type { MatchResultsProps } from '@/components/match-results/match-results.types';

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

export default function MatchResults(props: MatchResultsProps) {
    const { label, matches } = props;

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
                    return (
                        <TableRow
                            key={match.id}
                            className={MATCH_RESULTS_LAYOUT.row}
                        >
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
                                <span
                                    className={`${MATCH_RESULTS_LAYOUT.scoreCard} font-semibold tabular-nums`}
                                >
                                    {`${match.userOneScore ?? '—'} : ${match.userTwoScore ?? '—'}`}
                                </span>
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
