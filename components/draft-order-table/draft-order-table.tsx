import type { DraftOrderTableProps } from '@/components/draft-order-table/draft-order-table.types';

import {
    Table,
    TableBody,
    TableCaption,
    TableCell,
    TableHead,
    TableHeader,
    TableRow
} from '@/components/ui/table';

export default function DraftOrderTable(props: DraftOrderTableProps) {
    const { label, rows } = props;

    return (
        <Table className="table-fixed text-xs sm:text-sm">
            <TableCaption className="sr-only">{label}</TableCaption>
            <colgroup>
                <col className="w-24" />
                <col />
            </colgroup>
            <TableHeader>
                <TableRow className="border-primary/20 hover:bg-transparent">
                    <TableHead scope="col" className="text-center text-primary">
                        kolejność
                    </TableHead>
                    <TableHead scope="col" className="text-primary">
                        drużyna
                    </TableHead>
                </TableRow>
            </TableHeader>
            <TableBody>
                {rows.map(row => {
                    return (
                        <TableRow
                            key={row.draftOrder}
                            className="border-primary/20 hover:bg-transparent"
                        >
                            <TableCell className="text-center tabular-nums">
                                {row.draftOrder}
                            </TableCell>
                            <TableCell className="wrap-anywhere whitespace-normal">
                                {row.teamName}
                            </TableCell>
                        </TableRow>
                    );
                })}
            </TableBody>
        </Table>
    );
}
