import type { TrybunaChampionsProps } from '@/components/trybuna-champions/trybuna-champions.types';

import { ChampionCard } from '@/components/champion-card';
import { CHAMPION_CARD_TITLES } from '@/components/trybuna-champions/trybuna-champions.constants';
import { cn } from '@/utils/utils';

export default function TrybunaChampions(props: TrybunaChampionsProps) {
    const { champions } = props;
    const { megaliga, grandPrix } = champions;

    if (!megaliga && !grandPrix) {
        return null;
    }

    return (
        <div
            className={cn(
                'grid justify-items-center gap-3 lg:gap-6',
                megaliga && grandPrix && 'grid-cols-2'
            )}
        >
            {megaliga && (
                <ChampionCard
                    title={CHAMPION_CARD_TITLES.megaliga}
                    teamName={megaliga.teamName}
                    logoUrl={megaliga.logoUrl}
                />
            )}
            {grandPrix && (
                <ChampionCard
                    title={CHAMPION_CARD_TITLES.grandPrix}
                    coachName={grandPrix.coachName}
                />
            )}
        </div>
    );
}
