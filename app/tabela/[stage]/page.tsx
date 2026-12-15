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
                'mx-auto flex w-full flex-col',
                isMegaliga
                    ? 'max-w-xl gap-6 lg:gap-8'
                    : '-mt-4 gap-5 lg:-mt-8 lg:gap-14'
            )}
        >
            <PageHeading
                className={cn(
                    'self-center rounded-xl bg-panel-surface py-2',
                    isMegaliga
                        ? 'px-8 text-base lowercase sm:text-base'
                        : 'px-3 text-sm font-semibold sm:text-sm lg:px-5'
                )}
            >
                {isMegaliga ? title : 'tabela - playoff'}
            </PageHeading>
            {isMegaliga ? (
                <MegaligaStandingsSuspense />
            ) : (
                <PlayoffBracketSuspense />
            )}
        </div>
    );
}
