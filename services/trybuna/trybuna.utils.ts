import type {
    GetLatestPublishedRoundParamsType,
    PublishedRoundType,
    TrybunaMatchSourceType,
    TrybunaMatchType
} from '@/services/trybuna/trybuna.types';

export function getLatestPublishedRound(
    params: GetLatestPublishedRoundParamsType
): PublishedRoundType | null {
    const regularSeasonDates: Partial<Record<number, Date>> | undefined =
        params.firstPublishedAt?.regularSeason;
    const playoffDates: Partial<Record<number, Date>> | undefined =
        params.firstPublishedAt?.playoff;
    let latestRound: PublishedRoundType | null = null;

    for (const [round, isCalculated] of Object.entries(
        params.isScoreCalculatded ?? {}
    )) {
        const roundNumber = Number(round);
        const publishedAt = regularSeasonDates?.[roundNumber];
        if (
            isCalculated === true &&
            publishedAt &&
            (!latestRound || publishedAt > latestRound.publishedAt)
        ) {
            latestRound = { stage: 'regularSeason', roundNumber, publishedAt };
        }
    }

    for (const [round, isCalculated] of Object.entries(
        params.isScoreCalculatdedPlayoff ?? {}
    )) {
        const roundNumber = Number(round);
        const publishedAt = playoffDates?.[roundNumber];
        if (
            isCalculated === true &&
            publishedAt &&
            (!latestRound || publishedAt > latestRound.publishedAt)
        ) {
            latestRound = { stage: 'playoff', roundNumber, publishedAt };
        }
    }

    return latestRound;
}

export function mapMatchResults(
    schedules: TrybunaMatchSourceType[]
): TrybunaMatchType[] {
    return schedules.map(schedule => {
        return {
            id: schedule.id.toString(),
            userOne: schedule.userOne,
            userTwo: schedule.userTwo,
            userOneScore: schedule.userOneScore ?? null,
            userTwoScore: schedule.userTwoScore ?? null
        };
    });
}
