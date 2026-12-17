import 'server-only';

import type { WynikiRoundRequestProps } from '@/components/wyniki-round/wyniki-round.types';

import WynikiRound from '@/components/wyniki-round/wyniki-round';
import { getWynikiRound } from '@/services/wyniki';

export default async function WynikiRoundDataFetcher(
    props: WynikiRoundRequestProps
) {
    const { label, roundNumber, seasonStage } = props;
    const { cmsContent, matches } = await getWynikiRound({
        roundNumber,
        seasonStage
    });

    return (
        <WynikiRound label={label} cmsContent={cmsContent} matches={matches} />
    );
}
