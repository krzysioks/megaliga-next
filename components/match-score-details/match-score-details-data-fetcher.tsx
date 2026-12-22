import 'server-only';

import type { MatchScoreDetailsRequestProps } from '@/components/match-score-details/match-score-details.types';

import { notFound } from 'next/navigation';

import MatchScoreDetails from '@/components/match-score-details/match-score-details';
import { getMatchScoreRows } from '@/components/match-score-details/match-score-details.utils';
import { MatchScoreTeam } from '@/components/match-score-team';
import { objectIdSchema } from '@/db/models/schema.types';
import { getRoundMatchIdBySlug } from '@/services/results';
import { getScoreDetails } from '@/services/score-details';
import { formatMatchupLabel } from '@/utils/utils';

export default async function MatchScoreDetailsDataFetcher(
    props: MatchScoreDetailsRequestProps
) {
    const { roundLabel, roundHref, roundNumber, seasonStage, matchKey } = props;
    const scheduleId = objectIdSchema.unwrap().safeParse(matchKey).success
        ? matchKey
        : await getRoundMatchIdBySlug({
              roundNumber,
              seasonStage,
              slug: matchKey
          });
    if (scheduleId === null) {
        notFound();
    }

    const result = scheduleId
        ? await getScoreDetails({ roundNumber, seasonStage, scheduleId })
        : null;

    if (result?.status === 'not-found') {
        notFound();
    }

    if (result?.status !== 'available') {
        return (
            <MatchScoreDetails roundLabel={roundLabel} roundHref={roundHref} />
        );
    }

    const { teamOne, teamTwo, userOneScore, userTwoScore } = result.details;
    const matchup = formatMatchupLabel({
        homeTeamName: teamOne.teamName,
        awayTeamName: teamTwo.teamName
    });
    return (
        <MatchScoreDetails
            roundLabel={roundLabel}
            roundHref={roundHref}
            matchup={matchup}
        >
            <MatchScoreTeam
                side="home"
                teamName={teamOne.teamName}
                score={userOneScore}
                setPlayDescriptions={teamOne.setPlayDescriptions}
                rows={getMatchScoreRows(teamOne)}
            />
            <MatchScoreTeam
                side="away"
                teamName={teamTwo.teamName}
                score={userTwoScore}
                setPlayDescriptions={teamTwo.setPlayDescriptions}
                rows={getMatchScoreRows(teamTwo)}
            />
        </MatchScoreDetails>
    );
}
