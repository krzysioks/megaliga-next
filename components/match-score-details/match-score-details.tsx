import type { MatchScoreDetailsProps } from '@/components/match-score-details/match-score-details.types';

import { Breadcrumbs } from '@/components/breadcrumbs';
import { MatchLoadingLabel } from '@/components/match-loading-label';
import { PageHeading } from '@/components/page-heading';
import { MATCHUP_FALLBACK_LABEL } from '@/utils/utils.constants';

export default function MatchScoreDetails(props: MatchScoreDetailsProps) {
    const { roundLabel, roundHref, matchup, children, loadingMatchHref } =
        props;
    const breadcrumbLabel = loadingMatchHref ? (
        <MatchLoadingLabel href={loadingMatchHref} />
    ) : (
        matchup || MATCHUP_FALLBACK_LABEL
    );
    const showDetails = Boolean(matchup || loadingMatchHref || children);
    const headingClassName =
        'max-w-full self-center rounded-xl bg-panel-surface px-8 py-2 text-center text-base leading-6 wrap-anywhere sm:text-base';

    return (
        <>
            <Breadcrumbs
                items={[
                    { label: roundLabel, href: roundHref },
                    { label: breadcrumbLabel }
                ]}
            />
            {showDetails && (
                <div
                    aria-hidden={loadingMatchHref ? true : undefined}
                    className="flex min-w-0 flex-col gap-6 lg:gap-8"
                >
                    {matchup ? (
                        <PageHeading level={2} className={headingClassName}>
                            {matchup}
                        </PageHeading>
                    ) : (
                        loadingMatchHref && (
                            <MatchLoadingLabel
                                href={loadingMatchHref}
                                headingClassName={headingClassName}
                            />
                        )
                    )}
                    <div className="grid min-w-0 gap-3 lg:grid-cols-2 lg:gap-6">
                        {children}
                    </div>
                </div>
            )}
        </>
    );
}
