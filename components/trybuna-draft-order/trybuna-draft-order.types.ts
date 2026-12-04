import type { TrybunaDraftOrderReturnType } from '@/services/trybuna/trybuna.types';

export interface TrybunaDraftOrderProps {
    orders: readonly TrybunaDraftOrderReturnType[];
}
