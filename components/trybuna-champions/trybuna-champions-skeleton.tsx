import { CHAMPION_CARD_TITLES } from '@/components/trybuna-champions/trybuna-champions.constants';
import { Skeleton } from '@/components/ui/skeleton';

export default function TrybunaChampionsSkeleton() {
    return (
        <div
            aria-hidden="true"
            className="grid grid-cols-2 justify-items-center gap-3 lg:gap-6"
        >
            {Object.entries(CHAMPION_CARD_TITLES).map(
                ([competition, title]) => {
                    return (
                        <div
                            key={competition}
                            className="flex min-w-0 w-full max-w-64 flex-col items-center gap-3 rounded-xl bg-panel-surface px-2 py-4 lg:gap-4 lg:p-6"
                        >
                            <Skeleton className="max-w-full text-center text-base font-semibold lg:text-lg">
                                <span className="invisible">{title}</span>
                            </Skeleton>
                            <div className="flex w-full items-center justify-center gap-1.5 lg:flex-col lg:gap-2">
                                <Skeleton className="size-10 shrink-0 rounded-full sm:size-12 lg:size-24" />
                                <Skeleton className="h-4 w-1/2 sm:h-5" />
                            </div>
                        </div>
                    );
                }
            )}
        </div>
    );
}
