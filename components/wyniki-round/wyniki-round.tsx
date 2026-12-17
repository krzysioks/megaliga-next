import 'server-only';

import type { WynikiRoundProps } from '@/components/wyniki-round/wyniki-round.types';

import { CmsBlocks } from '@/components/cms-blocks';
import { ContentPanel } from '@/components/content-panel';
import { MatchResults } from '@/components/match-results';

export default function WynikiRound(props: WynikiRoundProps) {
    const { cmsContent, matches, label } = props;
    const scheduleBlocks = Array.isArray(cmsContent?.blocks)
        ? cmsContent.blocks
        : [];
    if (!scheduleBlocks.length && !matches.length) {
        return null;
    }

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
                    <MatchResults label={label} matches={matches} />
                </ContentPanel>
            )}
        </div>
    );
}
