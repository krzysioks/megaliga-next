import type {
    TribuneChampionHistoryReturnType,
    TribuneDraftOrderReturnType,
    TribuneDraftOpsReturnType,
    TribuneResultsReturnType
} from '@/services/tribune/tribune.types';

export interface TribuneContentProps {
    results: TribuneResultsReturnType | null;
    orders: TribuneDraftOrderReturnType[];
    history: TribuneChampionHistoryReturnType;
}

export interface TribuneContentDataFetcherProps {
    results: Promise<TribuneContentProps['results']>;
    orders: Promise<TribuneContentProps['orders']>;
    history: TribuneContentProps['history'];
}

export interface TribuneContentSkeletonProps {
    draftOps: TribuneDraftOpsReturnType;
    resultsStage: TribuneResultsReturnType['stage'] | null;
    history: TribuneContentProps['history'];
}
