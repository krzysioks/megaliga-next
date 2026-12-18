import type { SeedScheduleType } from '@/scripts/results/seed-schedule.types';

import { mongo, Types } from 'mongoose';

import { DBClient } from '@/db/db-client';
import MegaligaScoresCmsModel, {
    megaligaScoresCmsZodSchema
} from '@/db/models/cms/megaliga-scores-cms';
import {
    DEV_DATABASE_NAME,
    DUPLICATE_KEY_CODE,
    ROUND_SCHEDULES
} from '@/scripts/results/seed-schedule.constants';

async function insertRoundSchedule(params: SeedScheduleType): Promise<boolean> {
    const { roundNumber, seasonStage, content } =
        megaligaScoresCmsZodSchema.parse({
            roundNumber: params.roundNumber,
            seasonStage: params.seasonStage,
            content: {
                blocks: params.lines.map(text => ({
                    type: 'paragraph',
                    data: { text }
                }))
            }
        });
    const round = { roundNumber, seasonStage };

    try {
        const result = await MegaligaScoresCmsModel.updateOne(
            round,
            {
                $setOnInsert: {
                    _id: new Types.ObjectId(params.id),
                    content
                }
            },
            { upsert: true, runValidators: true }
        );
        return result.upsertedCount === 1;
    } catch (error) {
        if (
            error instanceof mongo.MongoServerError &&
            error.code === DUPLICATE_KEY_CODE &&
            (await MegaligaScoresCmsModel.exists(round))
        ) {
            return false;
        }

        throw error;
    }
}

async function run() {
    if (
        process.env.DB_NAME !== DEV_DATABASE_NAME ||
        process.env.NODE_ENV === 'production'
    ) {
        throw new Error(
            `The schedule seed requires DEV database ${DEV_DATABASE_NAME}.`
        );
    }

    const db = await new DBClient().connect();
    try {
        if (db.connection.name !== DEV_DATABASE_NAME) {
            throw new Error(`Connected database must be ${DEV_DATABASE_NAME}.`);
        }

        for (const schedule of ROUND_SCHEDULES) {
            const inserted = await insertRoundSchedule(schedule);
            console.log(
                inserted
                    ? `Inserted schedule for ${schedule.label}.`
                    : `Schedule already exists for ${schedule.label}.`
            );
        }
    } finally {
        await db.disconnect();
    }
}

run().catch(error => {
    console.error(error instanceof Error ? error.message : error);
    process.exitCode = 1;
});
