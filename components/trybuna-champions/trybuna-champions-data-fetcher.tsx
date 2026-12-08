import 'server-only';

import TrybunaChampions from '@/components/trybuna-champions/trybuna-champions';
import { getCurrentChampions } from '@/services/trybuna';

export default async function TrybunaChampionsDataFetcher() {
    const champions = await getCurrentChampions();

    return <TrybunaChampions champions={champions} />;
}
