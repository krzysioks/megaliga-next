import type { TrybunaDraftOrderProps } from '@/components/trybuna-draft-order/trybuna-draft-order.types';

import { ContentPanel } from '@/components/content-panel';
import { DraftOrderTable } from '@/components/draft-order-table';
import { cn } from '@/utils/utils';

export default function TrybunaDraftOrder(props: TrybunaDraftOrderProps) {
    const { orders } = props;

    if (!orders.length) {
        return null;
    }

    return (
        <section className="flex flex-col gap-3 lg:gap-6">
            <h2 className="text-center text-base font-semibold text-primary lg:text-lg">
                Kolejność w drafcie
            </h2>
            <div
                className={cn(
                    'grid gap-3 lg:gap-6',
                    orders.length > 1 && 'lg:grid-cols-2'
                )}
            >
                {orders.map(order => {
                    const isPlayoff = order.group === 'playoff';
                    const title = isPlayoff
                        ? 'Runda playoff'
                        : `Grupa ${order.group}`;

                    return (
                        <ContentPanel
                            key={order.group}
                            title={title}
                            headingLevel={3}
                            compact
                        >
                            <div
                                role="region"
                                aria-label={title}
                                className={cn(
                                    isPlayoff && 'mx-auto w-full max-w-md'
                                )}
                            >
                                <DraftOrderTable
                                    label={title}
                                    rows={order.rows}
                                />
                            </div>
                        </ContentPanel>
                    );
                })}
            </div>
        </section>
    );
}
