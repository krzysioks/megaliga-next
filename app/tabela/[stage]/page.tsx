import 'server-only';

import type { StandingsPageProps } from '@/types';
import type { Metadata } from 'next';

import { notFound } from 'next/navigation';

import { MegaligaStandingsSuspense } from '@/components/megaliga-standings';
import { PageHeading } from '@/components/page-heading';
import { PlayoffBracketSuspense } from '@/components/playoff-bracket';
import { RESULT_STAGES } from '@/constants/site-navigation.constants';
import { cn } from '@/utils/utils';

export function generateStaticParams() {
    return RESULT_STAGES.map(stage => ({ stage: stage.slug }));
}

async function getStandingsStage(params: StandingsPageProps['params']) {
    const { stage } = await params;
    const resultStage = RESULT_STAGES.find(item => item.slug === stage);

    if (!resultStage) {
        notFound();
    }

    return { slug: resultStage.slug, title: `Tabela – ${resultStage.title}` };
}

export async function generateMetadata({
    params
}: StandingsPageProps): Promise<Metadata> {
    const { title } = await getStandingsStage(params);

    return { title, description: `${title}. Klasyfikacja drużyn w Megalidze.` };
}

export default async function StandingsPage(props: StandingsPageProps) {
    const { params } = props;

    const { slug, title } = await getStandingsStage(params);
    const isMegaliga = slug === 'megaliga';

    return (
        <div
            className={cn(
                'mx-auto flex w-full flex-col gap-6 lg:gap-8',
                isMegaliga && 'max-w-xl'
            )}
        >
            <PageHeading className="self-center rounded-xl bg-panel-surface px-8 py-2 text-base sm:text-base">
                {title}
            </PageHeading>
            {isMegaliga ? (
                <MegaligaStandingsSuspense />
            ) : (
                <PlayoffBracketSuspense />
            )}
        </div>
    );
}
