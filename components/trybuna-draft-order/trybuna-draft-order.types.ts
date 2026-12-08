import type {
    TrybunaDraftOrderReturnType,
    TrybunaDraftOpsReturnType
} from '@/services/trybuna/trybuna.types';

export interface TrybunaDraftOrderProps {
    orders: readonly TrybunaDraftOrderReturnType[];
}

export interface TrybunaDraftOrderSkeletonProps {
    draftOps: TrybunaDraftOpsReturnType;
}
