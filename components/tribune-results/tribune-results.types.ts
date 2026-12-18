import type { TribuneResultsReturnType } from '@/services/tribune/tribune.types';

export interface TribuneResultsProps {
    results: TribuneResultsReturnType;
}

export interface TribuneResultsSkeletonProps {
    stage: TribuneResultsReturnType['stage'];
}
