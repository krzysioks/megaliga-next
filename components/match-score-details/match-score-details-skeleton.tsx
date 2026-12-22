import type { MatchScoreDetailsRequestProps } from '@/components/match-score-details/match-score-details.types';
import type { MatchScoreHeatKeyType } from '@/components/match-score-team/match-score-team.types';
import type { ReactNode } from 'react';

import MatchScoreDetails from '@/components/match-score-details/match-score-details';
import { MatchScoreTeam } from '@/components/match-score-team';
import { Skeleton } from '@/components/ui/skeleton';
import {
    CALCULATION_HEAT_KEYS,
    STARTING_LINEUP_PLAYER_COUNT
} from '@/db/db.constants';

export default function MatchScoreDetailsSkeleton(
    props: MatchScoreDetailsRequestProps
) {
    const { roundLabel, roundHref, matchKey } = props;
    const score = <Skeleton className="mx-auto h-3 w-3" />;
    const heatCells = Object.fromEntries(
        CALCULATION_HEAT_KEYS.map(key => [key, score])
    ) as Record<MatchScoreHeatKeyType, ReactNode>;
    const cells = {
        name: <Skeleton className="h-3 w-4/5 max-w-24" />,
        ...heatCells,
        setPlay: score,
        comment: <Skeleton className="h-3 w-4/5" />
    };
    const rows = Array.from(
        { length: STARTING_LINEUP_PLAYER_COUNT + 1 },
        (_, index) => ({ id: index, cells })
    );

    return (
        <MatchScoreDetails
            roundLabel={roundLabel}
            roundHref={roundHref}
            loadingMatchHref={`${roundHref}/mecz/${matchKey}`}
        >
            <MatchScoreTeam side="home" rows={rows} loading />
            <MatchScoreTeam side="away" rows={rows} loading />
        </MatchScoreDetails>
    );
}
