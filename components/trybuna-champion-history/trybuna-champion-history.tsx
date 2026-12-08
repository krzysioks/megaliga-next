import type { TrybunaChampionHistoryProps } from '@/components/trybuna-champion-history/trybuna-champion-history.types';

import { ChampionHistory } from '@/components/champion-history';
import { CHAMPION_HISTORY_TITLES } from '@/components/trybuna-champion-history/trybuna-champion-history.constants';

export default function TrybunaChampionHistory(
    props: TrybunaChampionHistoryProps
) {
    const { history } = props;

    return (
        <>
            <ChampionHistory
                title={CHAMPION_HISTORY_TITLES.megaliga}
                entries={history.megaliga ?? []}
            />
            <ChampionHistory
                title={CHAMPION_HISTORY_TITLES.grandPrix}
                entries={history.grandPrix ?? []}
            />
        </>
    );
}
