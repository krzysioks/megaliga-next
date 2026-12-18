import 'server-only';

import PlayoffBracket from '@/components/playoff-bracket/playoff-bracket';
import { getPlayoffBracket } from '@/services/standings';

export default async function PlayoffBracketDataFetcher() {
    const bracket = await getPlayoffBracket();
    return <PlayoffBracket bracket={bracket} />;
}
