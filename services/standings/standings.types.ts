import type {
    SchedulePlayoffByStageDtoType,
    SchedulePlayoffType,
    SchedulePlayoffUserDtoType
} from '@/db/models/games/schedule-playoff';
import type { StandingsReturnType } from '@/db/models/standings';

export interface StandingsRowType extends Pick<
    StandingsReturnType,
    | 'place'
    | 'teamName'
    | 'played'
    | 'wins'
    | 'draw'
    | 'defeat'
    | 'balance'
    | 'points'
    | 'totalScore'
> {
    userId: string;
}

export type StandingsPlayoffStageType = SchedulePlayoffType['stage'];

export interface StandingsPlayoffTeamType extends SchedulePlayoffUserDtoType {
    seed: number;
    firstGameScore: number | null;
    secondGameScore: number | null;
    totalScore: number | null;
}

type StandingsPlayoffWinnerType = 'teamOne' | 'teamTwo';

export interface StandingsPlayoffMatchupType {
    id: string;
    teamOne: StandingsPlayoffTeamType;
    teamTwo: StandingsPlayoffTeamType;
    winner: StandingsPlayoffWinnerType | null;
}

export interface StandingsPlayoffBracketType {
    semifinals: StandingsPlayoffMatchupType[];
    final: StandingsPlayoffMatchupType | null;
    thirdPlace: StandingsPlayoffMatchupType | null;
    champion: SchedulePlayoffUserDtoType | null;
}

export interface ResolvePlayoffResultParamsType {
    firstLeg: SchedulePlayoffByStageDtoType['matchupOne'];
    secondLeg: SchedulePlayoffByStageDtoType['matchupOne'];
}

export interface StandingsPlayoffMatchupResultType {
    teamOneScore: number;
    teamTwoScore: number;
    winner: StandingsPlayoffWinnerType;
}
