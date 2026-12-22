import 'server-only';

import type { ResultsMatchPageProps } from '@/types';
import type { Metadata } from 'next';

import { MatchScoreDetailsSuspense } from '@/components/match-score-details';
import { PageHeading } from '@/components/page-heading';
import { getResultsRound } from '@/utils/results.utils';

export const metadata: Metadata = { title: 'Wyniki – Mecz' };

// The shared navigation needs the pathname, which depends on the runtime match key.
export const instant = false;

export default async function ResultsMatchPage(props: ResultsMatchPageProps) {
    const params = await props.params;
    const { label, href, round, isPlayoff } = getResultsRound(params);

    return (
        <div className="flex flex-col gap-6 lg:gap-8">
            <PageHeading className="self-center rounded-xl bg-panel-surface px-8 py-2 text-base sm:text-base">
                {label}
            </PageHeading>
            <MatchScoreDetailsSuspense
                roundLabel={label}
                roundHref={href}
                roundNumber={Number(round)}
                seasonStage={isPlayoff ? 'playoff' : 'regularSeason'}
                matchKey={params.matchKey}
            />
        </div>
    );
}
