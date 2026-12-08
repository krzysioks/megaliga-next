import type { TrybunaResultsProps } from '@/components/trybuna-results/trybuna-results.types';

import { ContentPanel } from '@/components/content-panel';
import { MatchResults } from '@/components/match-results';
import { PLAYOFF_RESULT_LABELS } from '@/components/trybuna-results/trybuna-results.constants';
import { cn } from '@/utils/utils';

export default function TrybunaResults(props: TrybunaResultsProps) {
    const { results, layout = 'fullWidth' } = props;
    const { stage, roundNumber, showGroupNames, groups } = results;
    const roundTitle = `Wyniki ${roundNumber} kolejki${stage === 'playoff' ? ' playoff' : ''}`;

    if (!showGroupNames) {
        return (
            <ContentPanel title={roundTitle} compact>
                <div
                    className={cn(
                        layout === 'centered' && 'mx-auto w-full max-w-[550px]'
                    )}
                >
                    <MatchResults
                        label={roundTitle}
                        matches={groups.flatMap(group => group.matches)}
                    />
                </div>
            </ContentPanel>
        );
    }

    return (
        <div
            className={cn(
                'grid gap-3 lg:gap-6',
                groups.length > 1 && 'lg:grid-cols-2'
            )}
        >
            {groups.map(group => {
                const groupTitle =
                    stage === 'regularSeason'
                        ? `Grupa ${group.name}`
                        : (PLAYOFF_RESULT_LABELS[group.name] ?? group.name);
                const title = `${roundTitle} · ${groupTitle}`;

                return (
                    <ContentPanel key={group.id} title={title} compact>
                        <MatchResults label={title} matches={group.matches} />
                    </ContentPanel>
                );
            })}
        </div>
    );
}
