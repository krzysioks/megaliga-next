import type { TrybunaChampionHistoryProps } from '@/components/trybuna-champion-history/trybuna-champion-history.types';

import { Skeleton } from '@/components/ui/skeleton';

export default function TrybunaChampionHistorySkeleton(
    props: TrybunaChampionHistoryProps
) {
    const {
        history: { megaliga, grandPrix }
    } = props;
    return Object.entries({ megaliga, grandPrix }).map(
        ([competition, entries]) => {
            if (!entries?.length) {
                return null;
            }

            return (
                <div
                    key={competition}
                    aria-hidden="true"
                    className="flex min-w-0 flex-col gap-3 rounded-xl bg-panel-surface p-4 lg:gap-4 lg:p-6"
                >
                    <Skeleton className="h-6 w-48 lg:h-7" />
                    <ul className="grid grid-cols-2 gap-3 text-center text-xs sm:text-sm lg:grid-cols-6 lg:gap-6">
                        {entries.map((entry, index) => {
                            const winnerName =
                                'teamName' in entry
                                    ? entry.teamName
                                    : entry.coachName;

                            return (
                                <li
                                    key={index}
                                    className="flex min-w-0 flex-col items-center gap-2"
                                >
                                    <Skeleton className="font-semibold">
                                        <span className="invisible">
                                            {entry.seasonName}
                                        </span>
                                    </Skeleton>
                                    <div className="flex min-w-0 flex-col items-center gap-1.5 sm:gap-2">
                                        <Skeleton className="size-25 rounded-full" />
                                        <Skeleton className="min-w-0 wrap-anywhere whitespace-normal">
                                            <span className="invisible">
                                                {winnerName}
                                            </span>
                                        </Skeleton>
                                    </div>
                                </li>
                            );
                        })}
                    </ul>
                </div>
            );
        }
    );
}
