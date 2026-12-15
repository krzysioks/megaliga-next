import type { MegaligaStandingsProps } from '@/components/megaliga-standings/megaliga-standings.types';

import { MEGALIGA_STANDINGS_COLUMNS } from '@/components/megaliga-standings/megaliga-standings.constants';
import { MegaligaTable } from '@/components/megaliga-table';

export default function MegaligaStandings(props: MegaligaStandingsProps) {
    const { rows } = props;
    if (!rows.length) {
        return null;
    }

    const tableRows = rows.map(row => {
        return {
            id: row.userId || row.place,
            cells: { ...row, totalScore: row.totalScore ?? '—' }
        };
    });

    return (
        <MegaligaTable columns={MEGALIGA_STANDINGS_COLUMNS} rows={tableRows} />
    );
}
