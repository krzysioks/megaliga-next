'use client';

import type { MatchResultLinkProps } from '@/components/match-result-link/match-result-link.types';

import Link from 'next/link';

import { useMatchResultLink } from '@/components/match-result-link/batons/use-match-result-link';

export default function MatchResultLink(props: MatchResultLinkProps) {
    const { href, matchup, accessibleLabel, className, score } = props;
    const { handleNavigate } = useMatchResultLink({ href, matchup });

    return (
        <Link
            href={href}
            aria-label={accessibleLabel}
            className={className}
            onNavigate={handleNavigate}
        >
            {score}
        </Link>
    );
}
