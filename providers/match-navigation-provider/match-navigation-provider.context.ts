'use client';

import type { MatchNavigationContextType } from '@/providers/match-navigation-provider/match-navigation-provider.types';

import { createContext } from 'react';

export const MatchNavigationContext =
    createContext<MatchNavigationContextType | null>(null);
