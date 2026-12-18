import type { TribuneChampionHistoryProps } from '@/components/tribune-champion-history/tribune-champion-history.types';

import { ChampionHistory } from '@/components/champion-history';
import { CHAMPION_HISTORY_TITLES } from '@/components/tribune-champion-history/tribune-champion-history.constants';

export default function TribuneChampionHistory(
    props: TribuneChampionHistoryProps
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
