import 'server-only';

import MegaligaStandings from '@/components/megaliga-standings/megaliga-standings';
import { getMegaligaStandings } from '@/services/standings';

export default async function MegaligaStandingsDataFetcher() {
    const rows = await getMegaligaStandings();
    return <MegaligaStandings rows={rows} />;
}
