import 'server-only';

import type { MatchScoreDetailsRequestProps } from '@/components/match-score-details/match-score-details.types';

import { notFound } from 'next/navigation';

import MatchScoreDetails from '@/components/match-score-details/match-score-details';
import { getMatchScoreRows } from '@/components/match-score-details/match-score-details.utils';
import { MatchScoreTeam } from '@/components/match-score-team';
import { getScoreDetails } from '@/services/score-details';

export default async function MatchScoreDetailsDataFetcher(
    props: MatchScoreDetailsRequestProps
) {
    const { roundLabel, roundHref, roundNumber, seasonStage, scheduleId } =
        props;
    const result = await getScoreDetails({
        roundNumber,
        seasonStage,
        scheduleId
    });

    if (result.status === 'not-found') {
        notFound();
    }

    if (result.status !== 'available') {
        return (
            <MatchScoreDetails roundLabel={roundLabel} roundHref={roundHref} />
        );
    }

    const { teamOne, teamTwo, userOneScore, userTwoScore } = result.details;
    return (
        <MatchScoreDetails
            roundLabel={roundLabel}
            roundHref={roundHref}
            matchup={`${teamOne.teamName} : ${teamTwo.teamName}`}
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
