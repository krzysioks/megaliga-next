import type {
    MatchScoreHeatKeyType,
    MatchScoreTeamProps
} from '@/components/match-score-team/match-score-team.types';
import type { ScoreDetailsTeamType } from '@/services/score-details/score-details.types';

import { MATCH_SCORE_TRAINER_LABEL } from '@/components/match-score-details/match-score-details.constants';
import { CALCULATION_HEAT_KEYS } from '@/db/db.constants';

export function getMatchScoreRows(
    team: ScoreDetailsTeamType
): MatchScoreTeamProps['rows'] {
    const riders = team.players.map((player, index) => {
        const { extraligaPlayerName, comment, ...scores } = player;
        return {
            id: index,
            cells: { name: extraligaPlayerName, ...scores, comment }
        };
    });
    const trainerHeats = Object.fromEntries(
        CALCULATION_HEAT_KEYS.map(key => [key, team.trainer?.[key]])
    ) as Record<MatchScoreHeatKeyType, number | undefined>;

    return [
        ...riders,
        {
            id: MATCH_SCORE_TRAINER_LABEL,
            cells: {
                name: MATCH_SCORE_TRAINER_LABEL,
                ...trainerHeats,
                setPlay: team.trainer?.setPlay,
                comment: team.trainer?.comment
            }
        }
    ];
}
