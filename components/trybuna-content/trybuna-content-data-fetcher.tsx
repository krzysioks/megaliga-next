import 'server-only';

import type { TrybunaContentDataFetcherProps } from '@/components/trybuna-content/trybuna-content.types';

import TrybunaContent from '@/components/trybuna-content/trybuna-content';

export default async function TrybunaContentDataFetcher(
    props: TrybunaContentDataFetcherProps
) {
    const { results: resultsRequest, orders: ordersRequest, history } = props;
    const [results, orders] = await Promise.all([
        resultsRequest,
        ordersRequest
    ]);

    return (
        <TrybunaContent results={results} orders={orders} history={history} />
    );
}
