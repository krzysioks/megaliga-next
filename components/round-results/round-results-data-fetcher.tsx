import 'server-only';

import type { RoundResultsRequestProps } from '@/components/round-results/round-results.types';

import RoundResults from '@/components/round-results/round-results';
import { getRoundResults } from '@/services/results';

export default async function RoundResultsDataFetcher(
    props: RoundResultsRequestProps
) {
    const { label, roundHref, roundNumber, seasonStage } = props;
    const { cmsContent, matches } = await getRoundResults({
        roundNumber,
        seasonStage
    });
    const scheduleBlocks = Array.isArray(cmsContent?.blocks)
        ? cmsContent.blocks
        : [];

    return (
        <RoundResults
            label={label}
            roundHref={roundHref}
            scheduleBlocks={scheduleBlocks}
            matches={matches}
        />
    );
}
