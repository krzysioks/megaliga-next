import type { MegaligaTableProps } from '@/components/megaliga-table/megaliga-table.types';

import {
    Table,
    TableBody,
    TableCaption,
    TableCell,
    TableHead,
    TableHeader,
    TableRow
} from '@/components/ui/table';
import { cn } from '@/utils/utils';

export default function MegaligaTable<ColumnKey extends string>(
    props: MegaligaTableProps<ColumnKey>
) {
    const { label, columns, rows, scrollBody = false } = props;
    const fullTableCellPadding =
        'px-1 first:pl-2 last:pr-2 lg:px-3 lg:first:pl-3 lg:last:pr-3';
    const bodyClassName = scrollBody
        ? 'block h-80 scrollbar-panel overflow-y-auto rounded-xl bg-panel-surface px-4 focus-visible:outline-2 focus-visible:outline-ring lg:h-260'
        : '[&_td]:bg-panel-surface [&_tr:first-child>td:first-child]:rounded-tl-xl [&_tr:first-child>td:last-child]:rounded-tr-xl [&_tr:last-child>td:first-child]:rounded-bl-xl [&_tr:last-child>td:last-child]:rounded-br-xl';
    const rowClassName = cn(
        'h-10 hover:bg-transparent',
        scrollBody
            ? 'table w-full table-fixed border-white/50'
            : '[&:not(:last-child)>td]:border-b [&>td]:border-white/50'
    );

    return (
        <Table
            className={cn(
                'border-separate border-spacing-0 lg:text-base',
                scrollBody ? 'block text-sm' : 'text-xs sm:text-sm'
            )}
        >
            <TableCaption className="sr-only">{label}</TableCaption>
            <TableHeader
                className={cn(
                    '[&_tr]:border-b-0',
                    scrollBody && 'block scrollbar-panel overflow-y-hidden'
                )}
            >
                <TableRow
                    className={cn(
                        'border-0 hover:bg-transparent',
                        scrollBody && 'table w-full table-fixed'
                    )}
                >
                    {columns.map(column => {
                        return (
                            <TableHead
                                key={column.id}
                                scope="col"
                                aria-label={column.accessibleLabel}
                                className={cn(
                                    'font-semibold',
                                    scrollBody
                                        ? 'px-4 text-white'
                                        : ['text-primary', fullTableCellPadding],
                                    column.align === 'right' && 'text-right',
                                    column.className
                                )}
                            >
                                {column.heading}
                            </TableHead>
                        );
                    })}
                </TableRow>
            </TableHeader>
            <TableBody
                tabIndex={scrollBody ? 0 : undefined}
                className={bodyClassName}
            >
                {rows.map(row => {
                    return (
                        <TableRow key={row.id} className={rowClassName}>
                            {columns.map(column => {
                                return (
                                    <TableCell
                                        key={column.id}
                                        className={cn(
                                            scrollBody
                                                ? 'px-0'
                                                : fullTableCellPadding,
                                            column.align === 'right'
                                                ? 'text-right'
                                                : 'text-left',
                                            column.numeric
                                                ? 'tabular-nums'
                                                : 'wrap-anywhere whitespace-normal',
                                            column.className
                                        )}
                                    >
                                        {row.cells[column.id]}
                                    </TableCell>
                                );
                            })}
                        </TableRow>
                    );
                })}
            </TableBody>
        </Table>
    );
}
