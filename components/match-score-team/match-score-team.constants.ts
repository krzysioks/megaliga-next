import type { MatchScoreColumnKeyType } from '@/components/match-score-team/match-score-team.types';
import type {
    MegaligaTableColumnType,
    MegaligaTableProps
} from '@/components/megaliga-table/megaliga-table.types';

import { CALCULATION_HEAT_KEYS } from '@/db/db.constants';

export const MATCH_SCORE_COLUMNS: readonly MegaligaTableColumnType<MatchScoreColumnKeyType>[] =
    [
        { id: 'name', heading: 'Zawodnik' },
        ...CALCULATION_HEAT_KEYS.map((id, index) => {
            return {
                id,
                heading: String(index + 1),
                numeric: true,
                className: 'text-center'
            };
        }),
        {
            id: 'setPlay',
            heading: 'zagr.',
            accessibleLabel: 'Punkty za zagrywki',
            numeric: true,
            className: 'w-8 text-center lg:w-9'
        },
        {
            id: 'comment',
            heading: 'komentarz',
            hideOnMobile: true,
            className: 'w-37'
        }
    ];

export const MATCH_SCORE_HEAT_COLUMN_GROUP: MegaligaTableProps<MatchScoreColumnKeyType>['columnGroup'] =
    {
        heading: 'bieg',
        firstColumnId: CALCULATION_HEAT_KEYS[0],
        lastColumnId: CALCULATION_HEAT_KEYS[CALCULATION_HEAT_KEYS.length - 1],
        className: 'w-40 lg:w-39 xl:w-48'
    };
