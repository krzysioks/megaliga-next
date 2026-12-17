import { model, Model, Schema, Types } from 'mongoose';
import { z } from 'zod';

import {
    MIN_REGULAR_SEASON_ROUND,
    MAX_REGULAR_SEASON_ROUND,
    MIN_PLAYOFF_ROUND,
    MAX_PLAYOFF_ROUND
} from '@/db/db.constants';
import { DatabaseRecordNotFoundError } from '@/db/db.errors';
import {
    booleanDefaultFalseSchema,
    stageEnumSchema
} from '@/db/models/schema.types';

//SeasonOps is representation of megaliga_season of old megaliga database

export const seasonOpsZodSchema = z.object({
    name: z.string().length(4),
    isCurrentSeason: booleanDefaultFalseSchema,
    numberOfGroups: z.number().min(1).max(2),
    showGroupNames: booleanDefaultFalseSchema,
    isScoreCalculatded: z.object({
        // defines if given round has scores calculated by admin
        1: booleanDefaultFalseSchema,
        2: booleanDefaultFalseSchema,
        3: booleanDefaultFalseSchema,
        4: booleanDefaultFalseSchema,
        5: booleanDefaultFalseSchema,
        6: booleanDefaultFalseSchema,
        7: booleanDefaultFalseSchema,
        8: booleanDefaultFalseSchema,
        9: booleanDefaultFalseSchema,
        10: booleanDefaultFalseSchema,
        11: booleanDefaultFalseSchema,
        12: booleanDefaultFalseSchema,
        13: booleanDefaultFalseSchema,
        14: booleanDefaultFalseSchema
    }),
    isScoreCalculatdedPlayoff: z.object({
        // defines if given playoff round has scores calculated by admin
        1: booleanDefaultFalseSchema,
        2: booleanDefaultFalseSchema,
        3: booleanDefaultFalseSchema,
        4: booleanDefaultFalseSchema
    }),
    firstPublishedAt: z
        .object({
            regularSeason: z
                .object({
                    1: z.date(),
                    2: z.date(),
                    3: z.date(),
                    4: z.date(),
                    5: z.date(),
                    6: z.date(),
                    7: z.date(),
                    8: z.date(),
                    9: z.date(),
                    10: z.date(),
                    11: z.date(),
                    12: z.date(),
                    13: z.date(),
                    14: z.date()
                })
                .partial()
                .optional(),
            playoff: z
                .object({
                    1: z.date(),
                    2: z.date(),
                    3: z.date(),
                    4: z.date()
                })
                .partial()
                .optional()
        })
        .optional()
});

export type SeasonOpsType = z.infer<typeof seasonOpsZodSchema>;

export type SeasonOpsReturnType = Pick<SeasonOpsType, 'name'> & {
    id: Types.ObjectId;
};

type SeasonOpsUpdateDataType = Partial<SeasonOpsType>;

interface SeasonOpsMethodsType {
    updateSeason: (updateData: SeasonOpsUpdateDataType) => Promise<void>;
}

interface SeasonOpsModelType extends Model<
    SeasonOpsType,
    '',
    SeasonOpsMethodsType
> {
    getHistorySeasons: () => Promise<SeasonOpsReturnType[] | []>;
    getCurrentSeason: () => Promise<SeasonOpsReturnType>;
    setNewSeason: () => Promise<void>;
    getScoreCalculationStatusByRound: (
        roundNumber: number,
        stage: z.infer<typeof stageEnumSchema>
    ) => Promise<boolean>;
    invalidateScoreCalculationByRound: (
        roundNumber: number,
        stage: z.infer<typeof stageEnumSchema>
    ) => Promise<void>;
    setRoundScoreCalculationDate: (
        seasonId: Types.ObjectId,
        roundNumber: number,
        stage: z.infer<typeof stageEnumSchema>
    ) => Promise<void>;
}

const seasonOpsSchema = new Schema<
    SeasonOpsType,
    SeasonOpsModelType,
    SeasonOpsMethodsType
>({
    name: { type: String, required: true, unique: true },
    isCurrentSeason: { type: Boolean, default: false },
    numberOfGroups: { type: Number, required: true },
    showGroupNames: { type: Boolean, default: false },
    isScoreCalculatded: {
        1: { type: Boolean, default: false },
        2: { type: Boolean, default: false },
        3: { type: Boolean, default: false },
        4: { type: Boolean, default: false },
        5: { type: Boolean, default: false },
        6: { type: Boolean, default: false },
        7: { type: Boolean, default: false },
        8: { type: Boolean, default: false },
        9: { type: Boolean, default: false },
        10: { type: Boolean, default: false },
        11: { type: Boolean, default: false },
        12: { type: Boolean, default: false },
        13: { type: Boolean, default: false },
        14: { type: Boolean, default: false }
    },
    isScoreCalculatdedPlayoff: {
        1: { type: Boolean, default: false },
        2: { type: Boolean, default: false },
        3: { type: Boolean, default: false },
        4: { type: Boolean, default: false }
    },
    firstPublishedAt: {
        regularSeason: {
            1: Date,
            2: Date,
            3: Date,
            4: Date,
            5: Date,
            6: Date,
            7: Date,
            8: Date,
            9: Date,
            10: Date,
            11: Date,
            12: Date,
            13: Date,
            14: Date
        },
        playoff: {
            1: Date,
            2: Date,
            3: Date,
            4: Date
        }
    }
});

seasonOpsSchema.static('getHistorySeasons', async function getHistorySeasons() {
    try {
        const documents = await this.find(
            { isCurrentSeason: false },
            { name: 1 }
        )
            .sort({ name: -1 })
            .exec();

        if (!documents || !documents.length) {
            return [];
        }

        return documents.map(document => {
            return {
                id: document._id,
                name: document.name
            };
        });
    } catch (error) {
        console.error('Error fetching history seasons:', error);
        throw error;
    }
});

seasonOpsSchema.static('getCurrentSeason', async function getCurrentSeason() {
    try {
        const document = await this.findOne({ isCurrentSeason: true }).exec();

        if (!document) {
            throw new Error(`Current season not found`);
        }

        return {
            id: document._id,
            name: document.name
        };
    } catch (error) {
        console.error('Error fetching current season:', error);
        throw error;
    }
});

// this method is used to update season fields, all fields of the document can be updated
seasonOpsSchema.method(
    'updateSeason',
    async function updateSeason(updateData: SeasonOpsUpdateDataType) {
        try {
            const safeUpdateData = Object.fromEntries(
                Object.entries(updateData).filter(
                    ([, value]) => value !== undefined
                )
            ) as SeasonOpsUpdateDataType;

            this.set(safeUpdateData);
            await this.save();
        } catch (error) {
            console.error('Error updating season:', error);
            throw error;
        }
    }
);

seasonOpsSchema.static('setNewSeason', async function setNewSeason() {
    try {
        const currentSeason = await this.getCurrentSeason();

        if (!currentSeason) {
            throw new Error('Current season not found');
        }

        const newSeasonName = (Number(currentSeason.name) + 1).toString();

        const currentSeasonDocument = await this.findById(
            currentSeason.id
        ).exec();

        if (!currentSeasonDocument) {
            throw new Error(
                `Season document not found for id: ${currentSeason.id}`
            );
        }

        await currentSeasonDocument.updateSeason({ isCurrentSeason: false });

        await this.create({
            name: newSeasonName,
            isCurrentSeason: true,
            numberOfGroups: 2
        });
    } catch (error) {
        console.error('Error setting new season:', error);
        throw error;
    }
});

seasonOpsSchema.static(
    'getScoreCalculationStatusByRound',
    async function getScoreCalculationStatusByRound(
        roundNumber: number,
        stage: z.infer<typeof stageEnumSchema>
    ) {
        try {
            if (stage === 'regularSeason') {
                if (roundNumber < 1 || roundNumber > 14) {
                    throw new Error(
                        `Invalid roundNumber: ${roundNumber}. Must be between 1 and 14`
                    );
                }
            } else if (stage === 'playoff') {
                if (roundNumber < 1 || roundNumber > 4) {
                    throw new Error(
                        `Invalid roundNumber: ${roundNumber}. Must be between 1 and 4`
                    );
                }
            } else {
                throw new Error(`Invalid stage: ${stage}`);
            }

            const document = await this.findOne({
                isCurrentSeason: true
            }).exec();

            if (!document) {
                throw new DatabaseRecordNotFoundError('Current season not found');
            }

            if (stage === 'regularSeason') {
                return document.isScoreCalculatded[
                    roundNumber as keyof SeasonOpsType['isScoreCalculatded']
                ];
            }

            return document.isScoreCalculatdedPlayoff[
                roundNumber as keyof SeasonOpsType['isScoreCalculatdedPlayoff']
            ];
        } catch (error) {
            if (!(error instanceof DatabaseRecordNotFoundError)) {
                console.error('Error fetching score calculation status:', error);
            }
            throw error;
        }
    }
);

seasonOpsSchema.static(
    'invalidateScoreCalculationByRound',
    async function invalidateScoreCalculationByRound(
        roundNumber: number,
        stage: z.infer<typeof stageEnumSchema>
    ) {
        try {
            if (stage !== 'regularSeason' && stage !== 'playoff') {
                throw new Error(`Invalid stage: ${stage}`);
            }
            const minimum =
                stage === 'regularSeason'
                    ? MIN_REGULAR_SEASON_ROUND
                    : MIN_PLAYOFF_ROUND;
            const maximum =
                stage === 'regularSeason'
                    ? MAX_REGULAR_SEASON_ROUND
                    : MAX_PLAYOFF_ROUND;
            if (roundNumber < minimum || roundNumber > maximum) {
                throw new Error(
                    `Invalid roundNumber: ${roundNumber}. Must be between ${minimum} and ${maximum}`
                );
            }
            const document = await this.findOne({
                isCurrentSeason: true
            }).exec();
            if (!document) {
                throw new Error('Current season not found');
            }
            const field =
                stage === 'regularSeason'
                    ? 'isScoreCalculatded'
                    : 'isScoreCalculatdedPlayoff';
            document.set(`${field}.${roundNumber}`, false);
            await document.save();
        } catch (error) {
            console.error(
                'Error invalidating score calculation status:',
                error
            );
            throw error;
        }
    }
);

seasonOpsSchema.static(
    'setRoundScoreCalculationDate',
    async function setRoundScoreCalculationDate(
        seasonId: Types.ObjectId,
        roundNumber: number,
        stage: z.infer<typeof stageEnumSchema>
    ) {
        try {
            if (stage !== 'regularSeason' && stage !== 'playoff') {
                throw new Error(`Invalid stage: ${stage}`);
            }

            const isRegularSeason = stage === 'regularSeason';
            const minimum = isRegularSeason
                ? MIN_REGULAR_SEASON_ROUND
                : MIN_PLAYOFF_ROUND;
            const maximum = isRegularSeason
                ? MAX_REGULAR_SEASON_ROUND
                : MAX_PLAYOFF_ROUND;
            if (
                !Number.isInteger(roundNumber) ||
                roundNumber < minimum ||
                roundNumber > maximum
            ) {
                throw new Error(
                    `Invalid roundNumber: ${roundNumber}. Must be a whole number between ${minimum} and ${maximum}`
                );
            }

            const calculationField = isRegularSeason
                ? 'isScoreCalculatded'
                : 'isScoreCalculatdedPlayoff';
            const publicationPath = `firstPublishedAt.${stage}.${roundNumber}`;
            const result = await this.updateOne(
                { _id: seasonId },
                [
                    {
                        $set: {
                            [`${calculationField}.${roundNumber}`]: true,
                            [publicationPath]: {
                                $ifNull: [`$${publicationPath}`, '$$NOW']
                            }
                        }
                    }
                ],
                { updatePipeline: true }
            ).exec();

            if (result.matchedCount === 0) {
                throw new Error(
                    `Season document not found for id: ${seasonId}`
                );
            }
        } catch (error) {
            console.error('Error marking round scores calculated:', error);
            throw error;
        }
    }
);

const SeasonOpsModel = model<SeasonOpsType, SeasonOpsModelType>(
    'SeasonOps',
    seasonOpsSchema
);

export default SeasonOpsModel;
