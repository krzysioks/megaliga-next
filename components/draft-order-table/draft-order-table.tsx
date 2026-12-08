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
            <TableHeader className="block overflow-y-hidden [scrollbar-gutter:stable] [scrollbar-width:thin] [&_tr]:border-b-0">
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
                className="block h-80 overflow-y-auto [scrollbar-color:var(--secondary)_transparent] [scrollbar-gutter:stable] [scrollbar-width:thin] lg:h-[65rem] [&_td]:bg-panel-surface [&_td:first-child]:w-28 [&_tr:first-child_td:first-child]:rounded-tl-xl [&_tr:first-child_td:last-child]:rounded-tr-xl [&_tr:last-child_td]:after:hidden [&_tr:last-child_td:first-child]:rounded-bl-xl [&_tr:last-child_td:last-child]:rounded-br-xl"
            >
                {rows.map(row => {
                    return (
                        <TableRow
                            key={row.draftOrder}
                            className="table h-10 w-full table-fixed border-0 hover:bg-transparent"
                        >
                            <TableCell className="relative px-4 text-left tabular-nums after:absolute after:right-0 after:bottom-0 after:left-4 after:h-px after:bg-white/50">
                                {row.draftOrder}
                            </TableCell>
                            <TableCell className="relative px-4 text-right wrap-anywhere whitespace-normal after:absolute after:right-4 after:bottom-0 after:left-0 after:h-px after:bg-white/50">
                                {row.teamName}
                            </TableCell>
                        </TableRow>
                    );
                })}
            </TableBody>
        </Table>
    );
}
