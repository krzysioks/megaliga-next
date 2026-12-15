export const MIN_REGULAR_SEASON_ROUND = 1;
export const MAX_REGULAR_SEASON_ROUND = 14;
export const MIN_PLAYOFF_ROUND = 1;
export const MAX_PLAYOFF_ROUND = 4;
export const MIN_REGULAR_SEASON_MATCH_COUNT = 6;
export const PLAYOFF_MATCH_COUNT = 2;
export const REGULAR_SEASON_GROUP_NAMES = ['dolce', 'gabbana'];
export const USERS_NOT_FOUND = 'Users not found';
export const CHAMPION_NOT_FOUND = 'Champion not found';

export const MAX_SET_PLAYS_PER_ROUND = 6;
export const MAX_SELECTIONS_PER_SET_PLAY = 2;
export const MAX_SELECTIONS_PER_RESERVE_SET_PLAY = 1;

export const STARTING_LINEUP_PLAYER_COUNT = 5;
export const BRUDNA_PALA_LEADER_COUNT = 4;

export const CALCULATION_HEAT_KEYS = [
    'heatOne',
    'heatTwo',
    'heatThree',
    'heatFour',
    'heatFive',
    'heatSix',
    'heatSeven'
] as const;

export const CALCULATION_FUNCTIONS = ['Lider', 'Joker', 'Kapitan'] as const;
export const CALCULATION_ROLES = ['PN', 'KB', 'P'] as const;
export const CALCULATION_RECIPIENT_TYPES = ['player', 'trainer'] as const;
export const SET_PLAY_CONTRIBUTION_TYPES = [
    'award',
    'replacementDifference',
    'trainerHeatDifference'
] as const;

export const STARTING_LINEUP_POSITION_KEYS = [
    'playerOne',
    'playerTwo',
    'playerThree',
    'playerFour',
    'playerFive'
] as const;

export const LIDER_FIRST_POINT_TOTAL = 11;
export const MAX_LIDER_POINTS = 5;
export const KAPITAN_POINTS = 4;
export const ORDINARY_RACE_BONUS = 1;

export const MAX_PLAYER_MODIFIER_POINTS = 10;
export const DISABLED_SET_PLAY_COMMENT_SUFFIX = ' (pominięta)';
export const GUARANTEED_START_COUNT = 5;
export const REMIS_POINTS = 6;
export const MAX_MORTAL_KOMBAT_COMBO_POINTS = 4;
export const NCD_POINTS = 4;
export const NCD6_CORRECT_POINTS = 6;
export const NCD6_INCORRECT_POINTS = -2;
export const SPARTACUS_POINTS = 3;
export const SPARTACUS_MIN_AVERAGE_DIFFERENCE = 0.12;
export const RYSZARD_KOWALSKI_POINTS = 2;
export const MAX_RYSZARD_KOWALSKI_POINTS = 6;
export const TACTICAL_START_INDEX = 5;

export const SPARTACUS_MIN_ROUND = 2;

export const FIFTH_PLAYER_INDEX = 4;

export const MUCHOMOR_ZERO_COUNT = 4;
export const MUCHOMOR_POINTS = 4;
export const PIJANY_CIESLAK_POINTS = 4;
export const PAULO_SOUSA_POINTS = 4;
export const TYPER_START_COUNT = 4;
export const TYPER_POINTS = 4;
export const WINNING_RACE_POINTS = 3;
export const BRUDNA_PALA_POINTS = [0, 0, 1, 2, 6] as const;
export const KFN_FIRST_INTERVAL = { minimum: 0, maximum: 12 };
export const KFN_INTERVAL_WIDTH = 10;
export const KFN_POINTS = 5;

export const STATISTICS_POINTS_AVERAGE_DECIMALS = 2;
export const STATISTICS_POINTS_PER_HEAT_DECIMALS = 3;

export const MONGODB_ATLAS_HOST = 'kp-cluster.9wm4hdz.mongodb.net';
