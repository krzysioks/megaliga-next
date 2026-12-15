import {
    MEGALIGA_STANDINGS_COLUMNS,
    MEGALIGA_STANDINGS_ROW_COUNT
} from '@/components/megaliga-standings/megaliga-standings.constants';
import { MegaligaTable } from '@/components/megaliga-table';
import { Skeleton } from '@/components/ui/skeleton';

export default function MegaligaStandingsSkeleton() {
    const number = <Skeleton className="ml-auto h-3 w-3/4" />;
    const cells = {
        place: number,
        teamName: <Skeleton className="h-3 w-4/5 max-w-36" />,
        played: number,
        wins: number,
        draw: number,
        defeat: number,
        totalScore: number,
        balance: number,
        points: number
    };
    const rows = Array.from(
        { length: MEGALIGA_STANDINGS_ROW_COUNT },
        (_, index) => ({ id: index, cells })
    );

    return (
        <div aria-hidden="true">
            <MegaligaTable
                columns={MEGALIGA_STANDINGS_COLUMNS}
                rows={rows}
            />
        </div>
    );
}
