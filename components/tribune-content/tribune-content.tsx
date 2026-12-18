import type { TribuneContentProps } from '@/components/tribune-content/tribune-content.types';

import { TribuneChampionHistory } from '@/components/tribune-champion-history';
import { TribuneDraftOrder } from '@/components/tribune-draft-order';
import { TribuneResults } from '@/components/tribune-results';

export default function TribuneContent(props: TribuneContentProps) {
    const { results, orders, history } = props;

    return (
        <div className="flex min-w-0 flex-col gap-6 lg:gap-8">
            {results && <TribuneResults results={results} />}
            <TribuneDraftOrder orders={orders} />
            <TribuneChampionHistory history={history} />
        </div>
    );
}
