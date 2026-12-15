import type { ReactNode } from 'react';

export interface MegaligaTableColumnType<ColumnKey extends string = string> {
    id: ColumnKey;
    heading: string;
    accessibleLabel?: string;
    align?: 'left' | 'right';
    numeric?: boolean;
    className?: string;
}

interface MegaligaTableRowType<ColumnKey extends string> {
    id: string | number;
    cells: Readonly<Record<ColumnKey, ReactNode>>;
}

export interface MegaligaTableProps<ColumnKey extends string> {
    'aria-label'?: string;
    columns: readonly MegaligaTableColumnType<ColumnKey>[];
    rows: readonly MegaligaTableRowType<NoInfer<ColumnKey>>[];
    scrollBody?: boolean;
}
