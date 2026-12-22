import type { MatchScoreDetailsProps } from '@/components/match-score-details/match-score-details.types';

import { Breadcrumbs } from '@/components/breadcrumbs';
import { MATCH_SCORE_BREADCRUMB_LABEL } from '@/components/match-score-details/match-score-details.constants';
import { PageHeading } from '@/components/page-heading';
import { Skeleton } from '@/components/ui/skeleton';

export default function MatchScoreDetails(props: MatchScoreDetailsProps) {
    const { roundLabel, roundHref, matchup, children, loading = false } = props;
    const headingClassName =
        'max-w-full self-center rounded-xl bg-panel-surface px-8 py-2 text-center text-base leading-6 wrap-anywhere sm:text-base';

    return (
        <>
            <Breadcrumbs
                items={[
                    { label: roundLabel, href: roundHref },
                    { label: matchup ?? MATCH_SCORE_BREADCRUMB_LABEL }
                ]}
            />
            {(matchup || loading) && (
                <div
                    aria-hidden={loading || undefined}
                    className="flex min-w-0 flex-col gap-6 lg:gap-8"
                >
                    {matchup ? (
                        <PageHeading level={2} className={headingClassName}>
                            {matchup}
                        </PageHeading>
                    ) : (
                        <div className={headingClassName}>
                            <Skeleton className="h-6 w-56 max-w-full" />
                        </div>
                    )}
                    <div className="grid min-w-0 gap-3 lg:grid-cols-2 lg:gap-6">
                        {children}
                    </div>
                </div>
            )}
        </>
    );
}
