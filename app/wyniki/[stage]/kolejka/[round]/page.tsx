import 'server-only';

import type { ResultsPageProps } from '@/types';
import type { Metadata } from 'next';

import { notFound } from 'next/navigation';

import { Breadcrumbs } from '@/components/breadcrumbs';
import { PageHeading } from '@/components/page-heading';
import { WynikiRoundSuspense } from '@/components/wyniki-round';
import { RESULT_STAGES } from '@/constants/site-navigation.constants';

export function generateStaticParams() {
    return RESULT_STAGES.flatMap(stage => {
        return stage.rounds.map(round => ({ stage: stage.slug, round }));
    });
}

async function getResultsRound(params: ResultsPageProps['params']) {
    const { stage, round } = await params;
    const resultStage = RESULT_STAGES.find(item => item.slug === stage);

    if (!resultStage || !resultStage.rounds.includes(round)) {
        notFound();
    }

    return { resultStage, round };
}

export async function generateMetadata(
    props: ResultsPageProps
): Promise<Metadata> {
    const { resultStage, round } = await getResultsRound(props.params);
    const title = `Wyniki – ${resultStage.title} – Kolejka ${round}`;

    return { title, description: `${title}. Rezultaty meczów Megaligi.` };
}

export default async function ResultsPage(props: ResultsPageProps) {
    const { resultStage, round } = await getResultsRound(props.params);
    const isPlayoff = resultStage.slug === 'playoffs';
    const title = `wyniki - ${round} kolejka${isPlayoff ? ' playoff' : ''}`;

    return (
        <div className="flex flex-col gap-6 lg:gap-8">
            <PageHeading className="self-center rounded-xl bg-panel-surface px-8 py-2 text-base sm:text-base">
                {title}
            </PageHeading>
            <Breadcrumbs items={[{ label: title }]} />
            <WynikiRoundSuspense
                label={title}
                roundNumber={Number(round)}
                seasonStage={isPlayoff ? 'playoff' : 'regularSeason'}
            />
        </div>
    );
}
