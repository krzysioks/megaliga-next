import 'server-only';

import type { TribuneContentDataFetcherProps } from '@/components/tribune-content/tribune-content.types';

import TribuneContent from '@/components/tribune-content/tribune-content';

export default async function TribuneContentDataFetcher(
    props: TribuneContentDataFetcherProps
) {
    const { results: resultsRequest, orders: ordersRequest, history } = props;
    const [results, orders] = await Promise.all([
        resultsRequest,
        ordersRequest
    ]);

    return (
        <TribuneContent results={results} orders={orders} history={history} />
    );
}
