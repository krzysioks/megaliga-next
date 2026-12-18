import 'server-only';

import TribuneChampions from '@/components/tribune-champions/tribune-champions';
import { getCurrentChampions } from '@/services/tribune';

export default async function TribuneChampionsDataFetcher() {
    const champions = await getCurrentChampions();

    return <TribuneChampions champions={champions} />;
}
