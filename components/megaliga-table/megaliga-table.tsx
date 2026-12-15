import type { MegaligaTableProps } from '@/components/megaliga-table/megaliga-table.types';

import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow
} from '@/components/ui/table';
import { cn } from '@/utils/utils';

export default function MegaligaTable<ColumnKey extends string>(
    props: MegaligaTableProps<ColumnKey>
) {
    const { 'aria-label': ariaLabel, columns, rows, scrollBody = false } = props;
    const fullTableCellPadding =
        'px-1 first:pl-2 last:pr-2 lg:px-3 lg:first:pl-5 lg:last:pr-5';
    const fullTableCellDivider =
        'relative after:pointer-events-none after:absolute after:inset-x-0 after:bottom-0 after:border-b after:border-white/50 first:after:left-2 last:after:right-2 lg:first:after:left-4 lg:last:after:right-4 group-last/standings-row:after:hidden';
    const bodyClassName = scrollBody
        ? 'block h-80 scrollbar-panel overflow-y-auto rounded-xl bg-panel-surface px-4 focus-visible:outline-2 focus-visible:outline-ring lg:h-260'
        : '[&_td]:bg-panel-surface [&_tr:first-child>td:first-child]:rounded-tl-xl [&_tr:first-child>td:last-child]:rounded-tr-xl [&_tr:last-child>td:first-child]:rounded-bl-xl [&_tr:last-child>td:last-child]:rounded-br-xl';
    const rowClassName = cn(
        'h-10 hover:bg-transparent',
        scrollBody
            ? 'table w-full table-fixed border-white/50'
            : 'group/standings-row border-0 first:h-12 last:h-12'
    );

    return (
        <Table
            aria-label={ariaLabel}
            className={cn(
                'border-separate border-spacing-0 lg:text-base',
                scrollBody
                    ? 'block text-sm'
                    : 'min-w-72 table-fixed text-xs text-primary sm:text-sm'
            )}
        >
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
                                                : [
                                                      fullTableCellPadding,
                                                      'py-0.5 leading-4',
                                                      fullTableCellDivider
                                                  ],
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
