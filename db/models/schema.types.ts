import { z } from 'zod';

import {
    CALCULATION_FUNCTIONS,
    CALCULATION_HEAT_KEYS,
    CALCULATION_RECIPIENT_TYPES,
    CALCULATION_ROLES,
    MAX_SET_PLAYS_PER_ROUND,
    SET_PLAY_CONTRIBUTION_TYPES,
    STARTING_LINEUP_PLAYER_COUNT
} from '@/db/db.constants';
import { blobImagePathSchema } from '@/utils/blob-image.utils';
import { MAX_IMAGE_URL_LENGTH } from '@/utils/utils.constants';

export enum ScheduleStatus {
    Generated = 'schedule generated',
    ReadyForGeneration = 'schedule ready for generation',
    NotReadyForGeneration = 'schedule not ready for generation'
}

export enum SetPlayEnumType {
    GwarancjaStartow = 'gwarancjaStartow',
    Remis = 'remis',
    Rezerwa = 'rezerwa',
    RezerwaGielda = 'rezerwaGielda',
    MortalKombatCombo = 'mortalKombatCombo',
    Muchomor = 'muchomor',
    Ncd = 'ncd',
    Ncd6 = 'ncd6',
    Spartacus = 'spartacus',
    PijanyCieslak = 'pijanyCieslak',
    BrudnaPala = 'brudnaPala',
    PauloSousa = 'pauloSousa',
    RyszardKowalski = 'ryszardKowalski',
    Typer = 'typer',
    Taktyczna = 'taktyczna',
    Awatar = 'awatar',
    KoloFortunyNorbiego = 'koloFortunyNorbiego'
}

// Shared Zod schemas for reusable types across models
export const heatSchema = z.number().min(0).max(100).default(0);
export const standardStringSchema = z.string().max(255);
export const draftNumberSchema = z.number().max(20).optional();
export const objectIdSchema = z
    .string()
    .regex(/^[0-9a-f]{24}$/i, 'Invalid ObjectId format')
    .optional();

export const uniquePlayerIdList = z
    .array(objectIdSchema.unwrap())
    .refine(ids => {
        return new Set(ids.map(id => id.toLowerCase())).size === ids.length;
    }, 'Player IDs must be present and distinct');

export const booleanDefaultFalseSchema = z.boolean().default(false);

export const playerRolesZodSchema = z
    .object({
        pn: z.object({
            playerId: objectIdSchema.unwrap(),
            isDisabled: booleanDefaultFalseSchema
        }),
        kb: objectIdSchema,
        p: objectIdSchema
    })
    .required()
    .refine(
        roles => new Set([roles.pn.playerId, roles.kb, roles.p]).size === 3,
        { message: 'A player can have only one role' }
    );

export const playerPositionsZodSchema = z.object({
    playerOne: objectIdSchema,
    playerTwo: objectIdSchema,
    playerThree: objectIdSchema,
    playerFour: objectIdSchema,
    playerFive: objectIdSchema
});

export const playerPositionsAndRolesZodSchema = playerPositionsZodSchema
    .extend({ roles: playerRolesZodSchema })
    .required();

export type PlayerPositionsAndRolesType = z.input<
    typeof playerPositionsAndRolesZodSchema
>;

export const playerHeatZodSchema = z
    .object({
        value: heatSchema.nullable().default(null),
        bonus: booleanDefaultFalseSchema,
        isNominated: booleanDefaultFalseSchema
    })
    .prefault({});

export const playerScoresZodSchema = z.object({
    heatOne: playerHeatZodSchema,
    heatTwo: playerHeatZodSchema,
    heatThree: playerHeatZodSchema,
    heatFour: playerHeatZodSchema,
    heatFive: playerHeatZodSchema,
    heatSix: playerHeatZodSchema,
    heatSeven: playerHeatZodSchema
});

export type PlayerScoresType = z.infer<typeof playerScoresZodSchema>;
export type PlayerScoresInputType = z.input<typeof playerScoresZodSchema>;

// Numeric heat scores are used by trainers, Typer, and history.
export const heatScoresSchema = z.object({
    heatOne: heatSchema,
    heatTwo: heatSchema,
    heatThree: heatSchema,
    heatFour: heatSchema,
    heatFive: heatSchema,
    heatSix: heatSchema,
    heatSeven: heatSchema
});

export const attemptZodSchema = heatScoresSchema.pick({
    heatOne: true,
    heatTwo: true,
    heatThree: true,
    heatFour: true
});

// Player schema for individual player stats in a game.
export const playerSchema = playerScoresZodSchema.extend({
    playerId: objectIdSchema, // Reference to player's document in Players collection
    // TODOKP Idea is to keep players in Players collection even if they are no more active in megaliga. We will add new field status to indicate if should be shown in draft for current season or not. Keeping players in Players collection will help to collect and keep statistics
    setPlay: z.number().max(100).default(0),
    comment: standardStringSchema.optional()
});

// Trainer schema for trainer stats in a game
export const trainerSchema = heatScoresSchema.extend({
    setPlay: heatSchema,
    comment: standardStringSchema.optional()
});

const historyHeatScoresSchema = z.object({
    heatOne: heatSchema.nullable().default(null),
    heatTwo: heatSchema.nullable().default(null),
    heatThree: heatSchema.nullable().default(null),
    heatFour: heatSchema.nullable().default(null),
    heatFive: heatSchema.nullable().default(null),
    heatSix: heatSchema.nullable().default(null),
    heatSeven: heatSchema.nullable().default(null)
});

export const historyPlayerSchema = historyHeatScoresSchema.extend({
    playerId: objectIdSchema,
    setPlay: z.number().max(100).default(0),
    comment: standardStringSchema.optional()
});

export type HistoryPlayerType = z.infer<typeof historyPlayerSchema>;

export const calculationPlayerZodSchema = z.object({
    playerId: objectIdSchema.unwrap(),
    nominalPlayerId: objectIdSchema.unwrap(),
    actualStartCount: z.number().int().min(0).max(CALCULATION_HEAT_KEYS.length),
    basePoints: z.number(),
    functionPoints: z.number(),
    rolePoints: z.number(),
    setPlayPoints: z.number(),
    function: z.enum(CALCULATION_FUNCTIONS).nullable(),
    role: z.enum(CALCULATION_ROLES).nullable()
});

export const calculationSetPlayRecipientZodSchema = z.object({
    recipientType: z.enum(CALCULATION_RECIPIENT_TYPES),
    playerId: objectIdSchema,
    nominalPlayerId: objectIdSchema,
    calculatedPoints: z.number(),
    creditedPoints: z.number(),
    setPlayContributionType: z.enum(SET_PLAY_CONTRIBUTION_TYPES)
});

export const selectedSetPlayCalculationResultZodSchema = z.object({
    selectedSetPlayId: objectIdSchema.unwrap(),
    setPlayId: objectIdSchema.unwrap(),
    name: standardStringSchema,
    type: z.enum(SetPlayEnumType),
    recipients: z.array(calculationSetPlayRecipientZodSchema)
});

export const teamCalculationDetailsZodSchema = z.object({
    players: z
        .array(calculationPlayerZodSchema)
        .length(STARTING_LINEUP_PLAYER_COUNT),
    trainer: z.object({
        heatPoints: z.number(),
        setPlayPoints: z.number()
    }),
    setPlayResults: z
        .array(selectedSetPlayCalculationResultZodSchema)
        .max(MAX_SET_PLAYS_PER_ROUND),
    floorAdjustment: z.number().min(0)
});

export type TeamCalculationDetailsType = z.infer<
    typeof teamCalculationDetailsZodSchema
>;

// Team schema for team details in a game (used for both teamOne and teamTwo)
export const historyTeamSchema = z.object({
    teamId: objectIdSchema, // Reference to team in HistoryTeam collection
    userId: objectIdSchema,
    score: z.number(),
    setPlays: z.string().default(''),
    players: z.array(historyPlayerSchema).optional(),
    trainer: trainerSchema.optional(),
    calculationDetails: teamCalculationDetailsZodSchema.optional()
});

export const teamSchema = z.object({
    userId: objectIdSchema, // Reference to  User model, from where we will populate team name
    players: z.array(playerSchema).optional(),
    trainer: trainerSchema.optional(),
    startingLineupId: objectIdSchema.optional(), // Reference to StartingLineup model, from which we will populate setplays
    calculationDetails: teamCalculationDetailsZodSchema.optional()
});

// Shared schemas for common patterns
export const nameSchema = z.string().min(2).max(60);
export const teamNameSchema = z.string().min(2).max(50);
export const logoUrlSchema = z.union([
    z.url().min(2).max(MAX_IMAGE_URL_LENGTH),
    blobImagePathSchema
]);
export const teamReferenceSchema = z.object({
    name: teamNameSchema,
    coachName: nameSchema.optional(),
    logoUrl: logoUrlSchema
});

export const placeSchema = z.number().min(1).max(20);

export const standingSchema = z.object({
    place: placeSchema,
    userId: objectIdSchema, // Reference to  User model, from where we will populate team name
    played: z.number().min(0).max(20),
    wins: z.number().min(0).max(20),
    draw: z.number().min(0).max(20),
    defeat: z.number().min(0).max(20),
    balance: z.number(),
    totalScore: z.number().min(0),
    points: z.number().min(0).max(70),
    ligueGroupsId: objectIdSchema
});

export const historyStandingSchema = z.object({
    place: placeSchema,
    teamId: objectIdSchema,
    played: z.number().min(1).max(20),
    wins: z.number().min(0).max(20),
    draw: z.number().min(0).max(20),
    defeat: z.number().min(0).max(20),
    balance: z.number(),
    points: z.number().min(0).max(70),
    ligueGroup: z.string()
});

export const standingPlayinSchema = historyStandingSchema.omit({
    ligueGroup: true
});

export const standingPlayoffSchema = z.object({
    place: placeSchema,
    teamId: objectIdSchema
});

export const standingsGrandPrixSchema = z.object({
    place: placeSchema,
    teamId: objectIdSchema,
    played: z.number().min(1).max(20),
    points: z.number().min(0).max(200)
});

export const numberDefaultZeroSchema = z.number().min(0).default(0);
export const numberSchema = z.number().min(0);
export const optionalStringSchema = z.string().optional();
export const stageEnumSchema = z.enum(['regularSeason', 'playoff', 'playIn']);
export const statusEnumSchema = z.enum(['active', 'inactive']);
export const actionCentreNotificationTypeSchema = z.enum([
    'ligueGroupLottery',
    'draftOrderLottery',
    'startingLineupSelection',
    'startingLineupSelectionPlayoff',
    'draftPick',
    'draftPickPlayoff'
]);
export const actionCentreNotificationStatusSchema = z.enum([
    'new',
    'completed'
]);
export const roundNumberSchema = z.number().min(1).max(20);
export const thropyTypeSchema = z.enum(['megaliga', 'grandprix']);
const editorJsBlockSchema = z.object({
    id: z.string().optional(),
    type: z.string().min(1),
    data: z.record(z.string(), z.unknown())
});

export const editorJsContentSchema = z.object({
    time: z.number().optional(),
    version: z.string().optional(),
    blocks: z.array(editorJsBlockSchema).min(1)
});
