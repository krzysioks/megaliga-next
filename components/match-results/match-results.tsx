import type { MatchResultsProps } from '@/components/match-results/match-results.types';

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
        <Table className="table-fixed text-xs sm:text-sm">
            <TableCaption className="sr-only">{label}</TableCaption>
            <colgroup>
                <col />
                <col className="w-16 sm:w-24" />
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
                            className="border-0 hover:bg-transparent"
                        >
                            <TableCell className="px-0.5 sm:px-2">
                                <TeamIdentity
                                    {...match.userOne}
                                    layout="home"
                                />
                            </TableCell>
                            <TableCell className="px-0.5 text-center sm:px-2">
                                <span className="inline-flex min-h-8 w-full items-center justify-center rounded-md bg-panel-surface font-semibold tabular-nums sm:min-h-9">
                                    {`${match.userOneScore ?? '—'} : ${match.userTwoScore ?? '—'}`}
                                </span>
                            </TableCell>
                            <TableCell className="px-0.5 sm:px-2">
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
