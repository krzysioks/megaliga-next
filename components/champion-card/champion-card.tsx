import type { ChampionCardProps } from '@/components/champion-card/champion-card.types';

import Image from 'next/image';

import { ContentPanel } from '@/components/content-panel';
import { TeamIdentity } from '@/components/team-identity';
import trophy from '@/public/pucharGP.png';

export default function ChampionCard(props: ChampionCardProps) {
    const { title } = props;

    if ('teamName' in props && props.compact) {
        return (
            <section className="w-fit max-w-full rounded-xl bg-panel-surface p-2.5 text-center text-xs leading-4 font-semibold text-primary">
                <TeamIdentity
                    layout="compactChampion"
                    title={title}
                    teamName={props.teamName}
                    logoUrl={props.logoUrl}
                />
            </section>
        );
    }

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
                            loading="eager"
                            sizes="(min-width: 1024px) 96px, (min-width: 640px) 48px, 40px"
                            className="size-10 shrink-0 object-contain sm:size-12 lg:size-24"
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
