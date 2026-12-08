import type {
    TrybunaChampionHistoryReturnType,
    TrybunaDraftOrderReturnType,
    TrybunaDraftOpsReturnType,
    TrybunaResultsReturnType
} from '@/services/trybuna/trybuna.types';

export interface TrybunaContentProps {
    results: TrybunaResultsReturnType | null;
    orders: TrybunaDraftOrderReturnType[];
    history: TrybunaChampionHistoryReturnType;
}

export interface TrybunaContentDataFetcherProps {
    results: Promise<TrybunaContentProps['results']>;
    orders: Promise<TrybunaContentProps['orders']>;
    history: TrybunaContentProps['history'];
}

export interface TrybunaContentSkeletonProps {
    draftOps: TrybunaDraftOpsReturnType;
    resultsStage: TrybunaResultsReturnType['stage'] | null;
    history: TrybunaContentProps['history'];
}
