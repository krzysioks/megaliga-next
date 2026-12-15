import type { PlayoffBracketProps } from '@/components/playoff-bracket/playoff-bracket.types';

import { Fragment } from 'react';

import { ChampionCard } from '@/components/champion-card';
import {
    PLAYOFF_BRACKET_TITLES,
    PLAYOFF_STAGE_HEADING_CLASS_NAME
} from '@/components/playoff-bracket/playoff-bracket.constants';
import { PlayoffMatchup } from '@/components/playoff-matchup';
import { cn } from '@/utils/utils';

export default function PlayoffBracket(props: PlayoffBracketProps) {
    const { bracket } = props;
    const { semifinals = [], final, thirdPlace, champion } = bracket ?? {};
    const [firstSemifinal, secondSemifinal] = semifinals;
    const isLoading = bracket === null;
    const showSemifinals = isLoading || semifinals.length > 0;
    const showFinal = isLoading || Boolean(final);
    const showMainMatchups = showSemifinals || showFinal;

    if (!showMainMatchups && !thirdPlace) {
        return null;
    }

    return (
        <div
            className={cn(
                'grid justify-items-center gap-5 lg:grid-cols-3 lg:items-start lg:gap-x-6',
                showMainMatchups &&
                    'lg:grid-rows-[auto_minmax(12rem,auto)_auto]'
            )}
        >
            {showSemifinals && (
                <h2
                    className={cn(
                        PLAYOFF_STAGE_HEADING_CLASS_NAME,
                        'lg:hidden'
                    )}
                >
                    {PLAYOFF_BRACKET_TITLES.semifinal}
                </h2>
            )}
            {[firstSemifinal, secondSemifinal].map((matchup, index) => {
                if (!isLoading && !matchup) {
                    return null;
                }

                const column =
                    index === 0 ? 'lg:col-start-1' : 'lg:col-start-3';
                const title =
                    index === 0
                        ? PLAYOFF_BRACKET_TITLES.firstSemifinal
                        : PLAYOFF_BRACKET_TITLES.secondSemifinal;

                return (
                    <Fragment key={title}>
                        <h2
                            className={cn(
                                PLAYOFF_STAGE_HEADING_CLASS_NAME,
                                'hidden lg:row-start-1 lg:block',
                                column
                            )}
                        >
                            {PLAYOFF_BRACKET_TITLES.semifinal}
                        </h2>
                        <PlayoffMatchup
                            className={cn('lg:row-start-3', column)}
                            matchup={matchup ?? null}
                            title={title}
                        />
                    </Fragment>
                );
            })}
            {showFinal && (
                <h2
                    className={cn(
                        PLAYOFF_STAGE_HEADING_CLASS_NAME,
                        'lg:col-start-2 lg:row-start-1',
                        showSemifinals && 'mt-5 lg:mt-0'
                    )}
                >
                    {PLAYOFF_BRACKET_TITLES.final}
                </h2>
            )}
            {champion && (
                <div className="min-w-0 max-w-75 self-end lg:col-start-2 lg:row-start-2">
                    <ChampionCard
                        compact
                        title={PLAYOFF_BRACKET_TITLES.champion}
                        teamName={champion.teamName}
                        logoUrl={champion.logoUrl}
                    />
                </div>
            )}
            {showFinal && (
                <PlayoffMatchup
                    className="lg:col-start-2 lg:row-start-3"
                    matchup={final ?? null}
                    title={PLAYOFF_BRACKET_TITLES.final}
                />
            )}
            {(isLoading || thirdPlace) && (
                <>
                    <h2
                        className={cn(
                            PLAYOFF_STAGE_HEADING_CLASS_NAME,
                            'lg:col-start-2',
                            showMainMatchups && 'mt-5 lg:row-start-4 lg:mt-27'
                        )}
                    >
                        {PLAYOFF_BRACKET_TITLES.thirdPlaceHeading}
                    </h2>
                    <PlayoffMatchup
                        className={cn(
                            'lg:col-start-2',
                            showMainMatchups && 'lg:row-start-5 lg:mt-9'
                        )}
                        matchup={thirdPlace ?? null}
                        title={PLAYOFF_BRACKET_TITLES.thirdPlace}
                    />
                </>
            )}
        </div>
    );
}
