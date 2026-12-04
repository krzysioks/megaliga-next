import type { ChampionCardProps } from '@/components/champion-card/champion-card.types';

import Image from 'next/image';

import { ContentPanel } from '@/components/content-panel';
import { TeamIdentity } from '@/components/team-identity';
import { CHAMPION_IMAGE } from '@/components/team-identity/team-identity.constants';
import trophy from '@/public/pucharGP.png';

export default function ChampionCard(props: ChampionCardProps) {
    const { title } = props;

    return (
        <ContentPanel
            title={title}
            className="h-full w-full max-w-64 text-center"
            compact
        >
            <div className="text-xs font-semibold sm:text-sm">
                {'teamName' in props ? (
                    <TeamIdentity
                        teamName={props.teamName}
                        logoUrl={props.logoUrl}
                        layout="champion"
                    />
                ) : (
                    <div className="flex items-center justify-center gap-1.5 lg:flex-col lg:gap-2">
                        <Image
                            src={trophy}
                            alt=""
                            sizes={CHAMPION_IMAGE.sizes}
                            className={`${CHAMPION_IMAGE.sizeClassName} shrink-0 object-contain`}
                        />
                        <span className="min-w-0 wrap-anywhere">
                            {props.coachName}
                        </span>
                    </div>
                )}
            </div>
        </ContentPanel>
    );
}
