import 'server-only';

import type { Metadata } from 'next';

import { redirect } from 'next/navigation';

import { SITE_PAGES } from '@/constants/site-navigation.constants';

// This redirect-only page has no UI for Next.js instant validation to check.
export const instant = false;

export function generateMetadata(): Metadata {
    const { description, title } = SITE_PAGES.trybuna;

    return { description, title };
}

export default function Home() {
    redirect(SITE_PAGES.trybuna.href);
}
