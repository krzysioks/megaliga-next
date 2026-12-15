import type { MegaligaStandingsColumnKeyType } from '@/components/megaliga-standings/megaliga-standings.types';
import type { MegaligaTableColumnType } from '@/components/megaliga-table/megaliga-table.types';

export const MEGALIGA_STANDINGS_ROW_COUNT = 12;

export const MEGALIGA_STANDINGS_COLUMNS = [
    {
        id: 'place',
        heading: 'm',
        accessibleLabel: 'Miejsce',
        align: 'right',
        numeric: true,
        className: 'w-6.5 sm:w-7 lg:w-11'
    },
    {
        id: 'teamName',
        heading: 'drużyna',
        accessibleLabel: 'Drużyna',
        className: 'px-0 sm:px-1 lg:px-3'
    },
    {
        id: 'played',
        heading: 'm',
        accessibleLabel: 'Mecze rozegrane',
        align: 'right',
        numeric: true,
        className: 'w-6 sm:w-7 lg:w-9'
    },
    {
        id: 'wins',
        heading: 'z',
        accessibleLabel: 'Zwycięstwa',
        align: 'right',
        numeric: true,
        className: 'w-5.5 sm:w-6 lg:w-8'
    },
    {
        id: 'draw',
        heading: 'r',
        accessibleLabel: 'Remisy',
        align: 'right',
        numeric: true,
        className: 'w-5.5 sm:w-6 lg:w-8'
    },
    {
        id: 'defeat',
        heading: 'p',
        accessibleLabel: 'Porażki',
        align: 'right',
        numeric: true,
        className: 'w-5.5 sm:w-6 lg:w-8'
    },
    {
        id: 'totalScore',
        heading: 'suma',
        accessibleLabel: 'Suma punktów meczowych',
        align: 'right',
        numeric: true,
        className: 'w-10 sm:w-11 lg:w-15'
    },
    {
        id: 'balance',
        heading: '+/-',
        accessibleLabel: 'Bilans punktów meczowych',
        align: 'right',
        numeric: true,
        className: 'w-9 sm:w-10 lg:w-14'
    },
    {
        id: 'points',
        heading: 'pkt',
        accessibleLabel: 'Punkty ligowe',
        align: 'right',
        numeric: true,
        className: 'w-7 sm:w-8 lg:w-14'
    }
] as const satisfies readonly MegaligaTableColumnType<MegaligaStandingsColumnKeyType>[];
