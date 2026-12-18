import type {
    TribuneDraftOrderReturnType,
    TribuneDraftOpsReturnType
} from '@/services/tribune/tribune.types';

export interface TribuneDraftOrderProps {
    orders: readonly TribuneDraftOrderReturnType[];
}

export interface TribuneDraftOrderSkeletonProps {
    draftOps: TribuneDraftOpsReturnType;
}
