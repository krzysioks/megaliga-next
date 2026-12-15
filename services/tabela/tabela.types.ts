import type {
    SchedulePlayoffByStageDtoType,
    SchedulePlayoffType,
    SchedulePlayoffUserDtoType
} from '@/db/models/games/schedule-playoff';
import type { StandingsReturnType } from '@/db/models/standings';

export interface TabelaStandingsRowType extends Pick<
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

export type TabelaPlayoffStageType = SchedulePlayoffType['stage'];

export interface TabelaPlayoffTeamType extends SchedulePlayoffUserDtoType {
    seed: number;
    firstGameScore: number | null;
    secondGameScore: number | null;
    totalScore: number | null;
}

type TabelaPlayoffWinnerType = 'teamOne' | 'teamTwo';

export interface TabelaPlayoffMatchupType {
    id: string;
    teamOne: TabelaPlayoffTeamType;
    teamTwo: TabelaPlayoffTeamType;
    winner: TabelaPlayoffWinnerType | null;
}

export interface TabelaPlayoffBracketType {
    semifinals: TabelaPlayoffMatchupType[];
    final: TabelaPlayoffMatchupType | null;
    thirdPlace: TabelaPlayoffMatchupType | null;
    champion: SchedulePlayoffUserDtoType | null;
}

export interface ResolvePlayoffResultParamsType {
    firstLeg: SchedulePlayoffByStageDtoType['matchupOne'];
    secondLeg: SchedulePlayoffByStageDtoType['matchupOne'];
}

export interface TabelaPlayoffMatchupResultType {
    teamOneScore: number;
    teamTwoScore: number;
    winner: TabelaPlayoffWinnerType;
}
