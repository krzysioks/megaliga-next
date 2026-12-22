import 'server-only';

import type { RoundResultsProps } from '@/components/round-results/round-results.types';

import { CmsBlocks } from '@/components/cms-blocks';
import { ContentPanel } from '@/components/content-panel';
import { MatchResults } from '@/components/match-results';
import { getMatchRouteKeys } from '@/utils/results.utils';

export default function RoundResults(props: RoundResultsProps) {
    const { scheduleBlocks, matches, label, roundHref } = props;
    if (!scheduleBlocks.length && !matches.length) {
        return null;
    }

    const routeKeys = getMatchRouteKeys(matches);
    const linkedMatches = matches.map((match, index) => {
        return { ...match, href: `${roundHref}/mecz/${routeKeys[index]}` };
    });

    return (
        <div className="mx-auto flex w-full max-w-xl flex-col gap-6 lg:gap-8">
            {scheduleBlocks.length > 0 && (
                <CmsBlocks
                    blocks={scheduleBlocks}
                    scrollRegionLabel="Terminarz Ekstraligi"
                    className="h-58 space-y-1 scrollbar-panel overflow-y-auto rounded-xl bg-panel-surface p-4 text-sm leading-5 text-primary wrap-anywhere focus-visible:outline-2 focus-visible:outline-ring lg:h-42 lg:p-6 lg:text-base lg:leading-5"
                />
            )}
            {matches.length > 0 && (
                <ContentPanel compact>
                    <MatchResults label={label} matches={linkedMatches} />
                </ContentPanel>
            )}
        </div>
    );
}
