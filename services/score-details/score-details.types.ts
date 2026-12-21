import type { CALCULATION_HEAT_KEYS } from '@/db/db.constants';
import type { ScoreDetailsReturnType } from '@/db/models/games/score-details';
import type { SeasonRoundParamsType } from '@/services/services.types';

export interface ScoreDetailsParamsType extends SeasonRoundParamsType {
    scheduleId: string;
}

export type ScoreDetailsPlayerHeatsType = Record<
    (typeof CALCULATION_HEAT_KEYS)[number],
    number | null
>;

export type ScoreDetailsPlayerType = Pick<
    ScoreDetailsReturnType['teamOne']['players'][number],
    'extraligaPlayerName' | 'setPlay' | 'comment'
> &
    ScoreDetailsPlayerHeatsType;

export interface ScoreDetailsTeamType extends Pick<
    ScoreDetailsReturnType['teamOne'],
    'teamName' | 'trainer' | 'setPlayDescriptions'
> {
    players: ScoreDetailsPlayerType[];
}

export interface ScoreDetailsMatchType extends Pick<
    ScoreDetailsReturnType,
    'userOneScore' | 'userTwoScore'
> {
    teamOne: ScoreDetailsTeamType;
    teamTwo: ScoreDetailsTeamType;
}

export type CachedScoreDetailsResultType =
    | { status: 'available'; details: ScoreDetailsMatchType }
    | { status: 'empty' }
    | { status: 'not-found' };

export type ScoreDetailsResultType =
    CachedScoreDetailsResultType | { status: 'unavailable' };
