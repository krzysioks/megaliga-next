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
    const {
        'aria-label': ariaLabel,
        columns,
        rows,
        columnGroup,
        compact = false,
        scrollBody = false
    } = props;
    const groupStart = columns.findIndex(
        column => column.id === columnGroup?.firstColumnId
    );
    const groupEnd = columns.findIndex(
        column => column.id === columnGroup?.lastColumnId
    );
    const groupSize = groupEnd - groupStart + 1;
    const lastMobileColumnId = columns.at(-1)?.hideOnMobile
        ? columns.findLast(column => !column.hideOnMobile)?.id
        : undefined;
    const fullTableCellPadding = compact
        ? 'px-1 first:pl-2 last:pr-2'
        : 'px-1 first:pl-2 last:pr-2 lg:px-3 lg:first:pl-5 lg:last:pr-5';
    const fullTableCellDivider = cn(
        'relative after:pointer-events-none after:absolute after:inset-x-0 after:bottom-0 after:border-b after:border-white/50 first:after:left-2 last:after:right-2 group-last/standings-row:after:hidden',
        !compact && 'lg:first:after:left-4 lg:last:after:right-4'
    );
    const bodyClassName = scrollBody
        ? 'block h-80 scrollbar-panel overflow-y-auto rounded-xl bg-panel-surface px-4 focus-visible:outline-2 focus-visible:outline-ring lg:h-260'
        : '[&_td]:bg-panel-surface [&_tr:first-child>td:first-child]:rounded-tl-xl [&_tr:first-child>td:last-child]:rounded-tr-xl [&_tr:last-child>td:first-child]:rounded-bl-xl [&_tr:last-child>td:last-child]:rounded-br-xl';
    const rowClassName = cn(
        compact ? 'h-9 hover:bg-transparent' : 'h-10 hover:bg-transparent',
        scrollBody
            ? 'table w-full table-fixed border-white/50'
            : cn(
                  'group/standings-row border-0',
                  !compact && 'first:h-12 last:h-12'
              )
    );
    const headerCells = columns.map((column, index) => {
        const outsideGroup =
            columnGroup && (index < groupStart || index > groupEnd);
        return (
            <TableHead
                key={column.id}
                scope="col"
                rowSpan={outsideGroup ? 2 : undefined}
                aria-label={column.accessibleLabel}
                className={cn(
                    'font-semibold',
                    scrollBody
                        ? 'px-4 text-white'
                        : ['text-primary', fullTableCellPadding],
                    compact && 'h-6',
                    outsideGroup && 'align-bottom',
                    column.hideOnMobile && 'hidden lg:table-cell',
                    column.id === lastMobileColumnId && 'max-lg:pr-2',
                    column.align === 'right' && 'text-right',
                    column.className
                )}
            >
                {column.heading}
            </TableHead>
        );
    });

    return (
        <Table
            aria-label={ariaLabel}
            className={cn(
                'border-separate border-spacing-0',
                !compact && 'lg:text-base',
                scrollBody
                    ? 'block text-sm'
                    : [
                          'min-w-72 table-fixed text-xs text-primary',
                          !compact && 'sm:text-sm'
                      ]
            )}
        >
            {columnGroup && (
                <>
                    {groupStart > 0 && <colgroup span={groupStart} />}
                    <colgroup span={groupSize} />
                </>
            )}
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
                    {columnGroup ? (
                        <>
                            {headerCells.slice(0, groupStart)}
                            <TableHead
                                scope="colgroup"
                                colSpan={groupSize}
                                className={cn(
                                    'text-center font-semibold text-primary',
                                    compact && 'h-6',
                                    columnGroup.className
                                )}
                            >
                                {columnGroup.heading}
                            </TableHead>
                            {headerCells.slice(groupEnd + 1)}
                        </>
                    ) : (
                        headerCells
                    )}
                </TableRow>
                {columnGroup && (
                    <TableRow className="border-0 hover:bg-transparent">
                        {headerCells.slice(groupStart, groupEnd + 1)}
                    </TableRow>
                )}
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
                                            column.hideOnMobile &&
                                                'hidden lg:table-cell',
                                            !scrollBody &&
                                                column.id ===
                                                    lastMobileColumnId &&
                                                'max-lg:pr-2 max-lg:after:right-2 max-lg:group-first/standings-row:rounded-tr-xl max-lg:group-last/standings-row:rounded-br-xl',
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
