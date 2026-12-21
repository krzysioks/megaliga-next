import type { ScoreDetailsReturnType } from '@/db/models/games/score-details';
import type {
    ScoreDetailsPlayerHeatsType,
    ScoreDetailsTeamType
} from '@/services/score-details/score-details.types';

import { CALCULATION_HEAT_KEYS } from '@/db/db.constants';

export function mapTeam(
    team: ScoreDetailsReturnType['teamOne']
): ScoreDetailsTeamType {
    return {
        teamName: team.teamName,
        players: team.players.map(player => {
            const heats = Object.fromEntries(
                CALCULATION_HEAT_KEYS.map(key => [key, player[key].value])
            ) as ScoreDetailsPlayerHeatsType;

            return {
                extraligaPlayerName: player.extraligaPlayerName,
                setPlay: player.setPlay,
                comment: player.comment,
                ...heats
            };
        }),
        trainer: team.trainer,
        setPlayDescriptions: team.setPlayDescriptions
    };
}
