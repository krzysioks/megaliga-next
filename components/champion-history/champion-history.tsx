import type { ChampionHistoryProps } from '@/components/champion-history/champion-history.types';

import { ContentPanel } from '@/components/content-panel';
import { TeamIdentity } from '@/components/team-identity';

export default function ChampionHistory(props: ChampionHistoryProps) {
    const { title, entries } = props;

    if (!entries.length) {
        return null;
    }

    return (
        <ContentPanel title={title}>
            <ul className="grid grid-cols-2 gap-3 text-center text-xs sm:text-sm lg:grid-cols-6 lg:gap-6">
                {entries.map((entry, index) => {
                    const isMegaligaChampion = 'teamName' in entry;
                    const winnerName = isMegaligaChampion
                        ? entry.teamName
                        : entry.coachName;

                    return (
                        <li
                            key={`${entry.seasonName}-${winnerName}-${index}`}
                            className="flex min-w-0 flex-col items-center gap-2"
                        >
                            <span className="font-semibold">
                                {entry.seasonName}
                            </span>
                            {isMegaligaChampion ? (
                                <TeamIdentity
                                    teamName={entry.teamName}
                                    logoUrl={entry.logoUrl}
                                    layout="history"
                                />
                            ) : (
                                <span className="wrap-anywhere">
                                    {entry.coachName}
                                </span>
                            )}
                        </li>
                    );
                })}
            </ul>
        </ContentPanel>
    );
}
