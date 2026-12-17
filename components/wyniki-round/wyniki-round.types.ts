import type {
    WynikiRoundParamsType,
    WynikiRoundType
} from '@/services/wyniki/wyniki.types';

export interface WynikiRoundProps extends WynikiRoundType {
    label: string;
}

export interface WynikiRoundRequestProps extends WynikiRoundParamsType {
    label: string;
}

export type WynikiRoundSkeletonProps = Pick<
    WynikiRoundParamsType,
    'seasonStage'
>;
