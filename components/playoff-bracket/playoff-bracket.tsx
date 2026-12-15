import type { PlayoffBracketProps } from '@/components/playoff-bracket/playoff-bracket.types';

import { ChampionCard } from '@/components/champion-card';
import { PLAYOFF_BRACKET_TITLES } from '@/components/playoff-bracket/playoff-bracket.constants';
import { PlayoffMatchup } from '@/components/playoff-matchup';
import { cn } from '@/utils/utils';

export default function PlayoffBracket(props: PlayoffBracketProps) {
    const { bracket } = props;
    const { semifinals = [], final, thirdPlace, champion } = bracket ?? {};
    const [firstSemifinal, secondSemifinal] = semifinals;
    const isLoading = bracket === null;
    const showSemifinals = isLoading || semifinals.length > 0;
    const showFinal = isLoading || Boolean(final);
    const mainRow = champion ? 'lg:row-start-2' : 'lg:row-start-1';
    const thirdPlaceRow = champion ? 'lg:row-start-3' : 'lg:row-start-2';

    if (!showSemifinals && !showFinal && !thirdPlace) {
        return null;
    }

    return (
        <div className="grid gap-3 lg:grid-cols-3 lg:items-start lg:gap-6">
            {showSemifinals && (
                <h2 className="px-2 text-base font-semibold text-primary lg:hidden">
                    {PLAYOFF_BRACKET_TITLES.semifinals}
                </h2>
            )}
            {(isLoading || firstSemifinal) && (
                <PlayoffMatchup
                    className={cn('lg:col-start-1', mainRow)}
                    hideTitleOnMobile
                    matchup={firstSemifinal ?? null}
                    title={PLAYOFF_BRACKET_TITLES.firstSemifinal}
                />
            )}
            {(isLoading || secondSemifinal) && (
                <PlayoffMatchup
                    className={cn('lg:col-start-3', mainRow)}
                    hideTitleOnMobile
                    matchup={secondSemifinal ?? null}
                    title={PLAYOFF_BRACKET_TITLES.secondSemifinal}
                />
            )}
            {champion && (
                <div className="flex justify-center lg:col-start-2 lg:row-start-1">
                    <ChampionCard
                        title={PLAYOFF_BRACKET_TITLES.champion}
                        teamName={champion.teamName}
                        logoUrl={champion.logoUrl}
                    />
                </div>
            )}
            {showFinal && (
                <PlayoffMatchup
                    className={cn('lg:col-start-2', mainRow)}
                    matchup={final ?? null}
                    title={PLAYOFF_BRACKET_TITLES.final}
                />
            )}
            {(isLoading || thirdPlace) && (
                <PlayoffMatchup
                    className={cn(
                        'lg:col-start-2',
                        (showSemifinals || showFinal) && thirdPlaceRow
                    )}
                    matchup={thirdPlace ?? null}
                    title={PLAYOFF_BRACKET_TITLES.thirdPlace}
                />
            )}
        </div>
    );
}
