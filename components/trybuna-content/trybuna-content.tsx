import type { TrybunaContentProps } from '@/components/trybuna-content/trybuna-content.types';

import { TrybunaChampionHistory } from '@/components/trybuna-champion-history';
import { TrybunaDraftOrder } from '@/components/trybuna-draft-order';
import { TrybunaResults } from '@/components/trybuna-results';

export default function TrybunaContent(props: TrybunaContentProps) {
    const { results, orders, history } = props;

    return (
        <div className="flex min-w-0 flex-col gap-6 lg:gap-8">
            {results && <TrybunaResults results={results} />}
            <TrybunaDraftOrder orders={orders} />
            <TrybunaChampionHistory history={history} />
        </div>
    );
}
