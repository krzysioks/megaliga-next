import type {
    ResolvePlayoffResultParamsType,
    StandingsPlayoffMatchupResultType
} from '@/services/standings/standings.types';

export function isFiniteScore(
    score: number | null | undefined
): score is number {
    return typeof score === 'number' && Number.isFinite(score);
}

export function resolvePlayoffResult(
    params: ResolvePlayoffResultParamsType
): StandingsPlayoffMatchupResultType | null {
    const scores = [
        params.firstLeg.teamOne.score,
        params.firstLeg.teamTwo.score,
        params.secondLeg.teamOne.score,
        params.secondLeg.teamTwo.score
    ];
    if (!scores.every(isFiniteScore) || scores.includes(0)) {
        return null;
    }

    const [firstLegOne, firstLegTwo, secondLegOne, secondLegTwo] = scores;
    const teamOneScore = firstLegOne + secondLegOne;
    const teamTwoScore = firstLegTwo + secondLegTwo;
    const teamOneWins =
        teamOneScore === teamTwoScore
            ? params.firstLeg.teamOne.seed <= params.firstLeg.teamTwo.seed
            : teamOneScore > teamTwoScore;

    return {
        teamOneScore,
        teamTwoScore,
        winner: teamOneWins ? 'teamOne' : 'teamTwo'
    };
}
