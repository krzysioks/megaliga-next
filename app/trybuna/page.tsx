import 'server-only';

import type { Metadata } from 'next';

import { PageHeading } from '@/components/page-heading';
import { TrybunaChampionsSuspense } from '@/components/trybuna-champions';
import { TrybunaContentSuspense } from '@/components/trybuna-content';
import { SITE_PAGES } from '@/constants/site-navigation.constants';

const { description, title } = SITE_PAGES.trybuna;

export function generateMetadata(): Metadata {
    return { description, title };
}

export default function Page() {
    return (
        <div className="flex flex-col gap-6 lg:gap-8">
            <PageHeading className="self-center rounded-xl bg-panel-surface px-8 py-2 text-base lowercase sm:text-base">
                {title}
            </PageHeading>
            <TrybunaChampionsSuspense />
            <TrybunaContentSuspense />
        </div>
    );
}
