import 'server-only';

import type { ResultsPageProps } from '@/types';
import type { Metadata } from 'next';

import { Breadcrumbs } from '@/components/breadcrumbs';
import { PageHeading } from '@/components/page-heading';
import { RoundResultsSuspense } from '@/components/round-results';
import { RESULT_STAGES } from '@/constants/site-navigation.constants';
import { getResultsRound } from '@/utils/results.utils';

export function generateStaticParams() {
    return RESULT_STAGES.flatMap(stage => {
        return stage.rounds.map(round => ({ stage: stage.slug, round }));
    });
}

export async function generateMetadata(
    props: ResultsPageProps
): Promise<Metadata> {
    const params = await props.params;
    const { resultStage, round } = getResultsRound(params);
    const title = `Wyniki – ${resultStage.title} – Kolejka ${round}`;

    return { title, description: `${title}. Rezultaty meczów Megaligi.` };
}

export default async function ResultsPage(props: ResultsPageProps) {
    const params = await props.params;
    const { round, isPlayoff, label, href } = getResultsRound(params);

    return (
        <div className="flex flex-col gap-6 lg:gap-8">
            <PageHeading className="self-center rounded-xl bg-panel-surface px-8 py-2 text-base sm:text-base">
                {label}
            </PageHeading>
            <Breadcrumbs items={[{ label }]} />
            <RoundResultsSuspense
                label={label}
                roundHref={href}
                roundNumber={Number(round)}
                seasonStage={isPlayoff ? 'playoff' : 'regularSeason'}
            />
        </div>
    );
}
