import type { ReactNode } from 'react';

export interface MegaligaTableColumnType<ColumnKey extends string = string> {
    id: ColumnKey;
    heading: string;
    accessibleLabel?: string;
    align?: 'left' | 'right';
    numeric?: boolean;
    hideOnMobile?: boolean;
    className?: string;
}

interface MegaligaTableRowType<ColumnKey extends string> {
    id: string | number;
    cells: Readonly<Record<ColumnKey, ReactNode>>;
}

interface MegaligaTableColumnGroupType<ColumnKey extends string> {
    heading: string;
    firstColumnId: ColumnKey;
    lastColumnId: ColumnKey;
    className?: string;
}

export interface MegaligaTableProps<ColumnKey extends string> {
    'aria-label'?: string;
    columns: readonly MegaligaTableColumnType<ColumnKey>[];
    rows: readonly MegaligaTableRowType<NoInfer<ColumnKey>>[];
    columnGroup?: MegaligaTableColumnGroupType<NoInfer<ColumnKey>>;
    compact?: boolean;
    scrollBody?: boolean;
}
