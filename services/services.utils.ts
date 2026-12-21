import 'server-only';

import type { SeasonRoundParamsType } from '@/services/services.types';

import { DatabaseRecordNotFoundError } from '@/db/db.errors';
import SeasonOpsModel from '@/db/models/season-ops';

export async function isRoundPublished(
    params: SeasonRoundParamsType
): Promise<boolean> {
    try {
        return await SeasonOpsModel.getScoreCalculationStatusByRound(
            params.roundNumber,
            params.seasonStage
        );
    } catch (error) {
        if (error instanceof DatabaseRecordNotFoundError) {
            return false;
        }

        throw error;
    }
}
