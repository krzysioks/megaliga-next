import type { TrybunaResultsReturnType } from '@/services/trybuna/trybuna.types';

export interface TrybunaResultsProps {
    results: TrybunaResultsReturnType;
}

export interface TrybunaResultsSkeletonProps {
    stage: TrybunaResultsReturnType['stage'];
}
