import type { CmsBlocksProps } from '@/components/cms-blocks/cms-blocks.types';
import type { MatchResult } from '@/components/match-results/match-results.types';

export interface RoundResultsProps {
    label: string;
    roundHref: string;
    scheduleBlocks: CmsBlocksProps['blocks'];
    matches: readonly MatchResult[];
}

export interface RoundResultsRequestProps {
    label: string;
    roundHref: string;
    roundNumber: number;
    seasonStage: 'regularSeason' | 'playoff';
}

export type RoundResultsSkeletonProps = Pick<
    RoundResultsRequestProps,
    'seasonStage'
>;
