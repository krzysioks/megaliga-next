import type { MegaligaTableColumnType } from '@/components/megaliga-table/megaliga-table.types';

export const DRAFT_ORDER_COLUMNS = [
    {
        id: 'draftOrder',
        heading: 'kolejność',
        numeric: true,
        className: 'w-28'
    },
    { id: 'teamName', heading: 'drużyna', align: 'right' }
] as const satisfies readonly MegaligaTableColumnType[];
