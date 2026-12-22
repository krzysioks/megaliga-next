'use client';

import type { MatchNavigationTargetType } from '@/providers/match-navigation-provider/match-navigation-provider.types';

import { useContext } from 'react';

import { MatchNavigationContext } from '@/providers/match-navigation-provider/match-navigation-provider.context';

export const useMatchResultLink = (params: MatchNavigationTargetType) => {
    const navigation = useContext(MatchNavigationContext);

    const handleNavigate = () => {
        navigation?.setPendingMatch(params);
    };

    return { handleNavigate };
};
