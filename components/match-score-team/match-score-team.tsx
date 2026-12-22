import type { MatchScoreTeamProps } from '@/components/match-score-team/match-score-team.types';

import { ContentPanel } from '@/components/content-panel';
import {
    MATCH_SCORE_COLUMNS,
    MATCH_SCORE_HEAT_COLUMN_GROUP
} from '@/components/match-score-team/match-score-team.constants';
import { MegaligaTable } from '@/components/megaliga-table';
import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/utils/utils';

export default function MatchScoreTeam(props: MatchScoreTeamProps) {
    const {
        side,
        teamName,
        score,
        setPlayDescriptions,
        loading = false,
        rows
    } = props;

    return (
        <ContentPanel compact>
            <header
                className={cn(
                    'flex min-h-7 items-baseline justify-between gap-3 text-base font-semibold leading-7 lg:text-lg',
                    side === 'away' && 'lg:flex-row-reverse lg:text-right'
                )}
            >
                {loading ? (
                    <Skeleton className="h-4 w-36 max-w-3/4 self-center" />
                ) : (
                    <h3 className="min-w-0 wrap-anywhere">{teamName}</h3>
                )}
                {loading ? (
                    <Skeleton className="h-4 w-8 self-center" />
                ) : (
                    <span className="shrink-0 tabular-nums">{score}</span>
                )}
            </header>
            <div className="min-h-12 text-xs leading-4 text-white wrap-anywhere lg:text-sm">
                {loading ? (
                    <div className="space-y-2 py-1">
                        <Skeleton className="h-2 w-11/12" />
                        <Skeleton className="h-2 w-4/5" />
                        <Skeleton className="h-2 w-2/3" />
                    </div>
                ) : (
                    <p>
                        <strong className="text-primary">Zagrywki:</strong>
                        {setPlayDescriptions && <> {setPlayDescriptions}</>}
                    </p>
                )}
            </div>
            <MegaligaTable
                aria-label={teamName}
                columns={MATCH_SCORE_COLUMNS}
                columnGroup={MATCH_SCORE_HEAT_COLUMN_GROUP}
                rows={rows}
                compact
            />
        </ContentPanel>
    );
}
