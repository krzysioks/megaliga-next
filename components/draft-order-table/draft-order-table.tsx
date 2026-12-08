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
        <Table className="block border-separate border-spacing-0 text-sm lg:text-base">
            <TableCaption className="sr-only">{label}</TableCaption>
            <TableHeader className="block scrollbar-panel overflow-y-hidden [&_tr]:border-b-0">
                <TableRow className="table w-full table-fixed border-0 hover:bg-transparent">
                    <TableHead
                        scope="col"
                        className="w-28 px-4 text-left font-semibold text-white"
                    >
                        kolejność
                    </TableHead>
                    <TableHead
                        scope="col"
                        className="px-4 text-right font-semibold text-white"
                    >
                        drużyna
                    </TableHead>
                </TableRow>
            </TableHeader>
            <TableBody
                tabIndex={0}
                className="block h-80 scrollbar-panel overflow-y-auto rounded-xl bg-panel-surface px-4 focus-visible:outline-2 focus-visible:outline-ring lg:h-260"
            >
                {rows.map(row => {
                    return (
                        <TableRow
                            key={row.draftOrder}
                            className="table h-10 w-full table-fixed border-white/50 hover:bg-transparent"
                        >
                            <TableCell className="w-28 px-0 text-left tabular-nums">
                                {row.draftOrder}
                            </TableCell>
                            <TableCell className="px-0 text-right wrap-anywhere whitespace-normal">
                                {row.teamName}
                            </TableCell>
                        </TableRow>
                    );
                })}
            </TableBody>
        </Table>
    );
}
