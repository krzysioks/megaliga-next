'use client';

import type {
    MatchNavigationProviderProps,
    MatchNavigationTargetType
} from '@/providers/match-navigation-provider/match-navigation-provider.types';

import { useState } from 'react';

import { MatchNavigationContext } from '@/providers/match-navigation-provider/match-navigation-provider.context';

export default function MatchNavigationProvider(
    props: MatchNavigationProviderProps
) {
    const { children } = props;
    const [pendingMatch, setPendingMatch] =
        useState<MatchNavigationTargetType | null>(null);

    return (
        <MatchNavigationContext value={{ pendingMatch, setPendingMatch }}>
            {children}
        </MatchNavigationContext>
    );
}
