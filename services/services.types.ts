import type { stageEnumSchema } from '@/db/models/schema.types';
import type { z } from 'zod';

export interface SeasonRoundParamsType {
    roundNumber: number;
    seasonStage: Extract<
        z.infer<typeof stageEnumSchema>,
        'regularSeason' | 'playoff'
    >;
}
