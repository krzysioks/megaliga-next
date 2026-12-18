import type { TribuneDraftOrderProps } from '@/components/tribune-draft-order/tribune-draft-order.types';

import { ContentPanel } from '@/components/content-panel';
import { MegaligaTable } from '@/components/megaliga-table';
import { DRAFT_ORDER_COLUMNS } from '@/components/tribune-draft-order/tribune-draft-order.constants';
import { cn } from '@/utils/utils';

export default function TribuneDraftOrder(props: TribuneDraftOrderProps) {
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
                                <MegaligaTable
                                    aria-label={title}
                                    columns={DRAFT_ORDER_COLUMNS}
                                    rows={order.rows.map(row => ({
                                        id: row.draftOrder,
                                        cells: row
                                    }))}
                                    scrollBody
                                />
                            </div>
                        </ContentPanel>
                    );
                })}
            </div>
        </section>
    );
}
