import 'server-only';

import { Suspense } from 'react';

import TribuneContentDataFetcher from '@/components/tribune-content/tribune-content-data-fetcher';
import TribuneContentSkeleton from '@/components/tribune-content/tribune-content-skeleton';
import {
    getChampionHistory,
    getDraftOps,
    getDraftOrder,
    getLatestResults,
    getLatestResultsRound
} from '@/services/tribune';

export default async function TribuneContentSuspense() {
    const draftOpsRequest = getDraftOps();
    const results = getLatestResults();
    const orders = draftOpsRequest.then(getDraftOrder);
    const [draftOps, resultsRound, history] = await Promise.all([
        draftOpsRequest,
        getLatestResultsRound(),
        getChampionHistory()
    ]);

    return (
        <Suspense
            fallback={
                <TribuneContentSkeleton
                    draftOps={draftOps}
                    resultsStage={resultsRound?.stage ?? null}
                    history={history}
                />
            }
        >
            <TribuneContentDataFetcher
                results={results}
                orders={orders}
                history={history}
            />
        </Suspense>
    );
}
