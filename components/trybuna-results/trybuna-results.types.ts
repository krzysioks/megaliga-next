import type { TrybunaResultsReturnType } from '@/services/trybuna/trybuna.types';

export interface TrybunaResultsProps {
    results: TrybunaResultsReturnType;
    layout?: 'fullWidth' | 'centered';
}

export interface TrybunaResultsSkeletonProps extends Pick<
    TrybunaResultsProps,
    'layout'
> {
    stage: TrybunaResultsReturnType['stage'];
}
