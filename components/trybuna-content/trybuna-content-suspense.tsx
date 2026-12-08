import 'server-only';

import { Suspense } from 'react';

import TrybunaContentDataFetcher from '@/components/trybuna-content/trybuna-content-data-fetcher';
import TrybunaContentSkeleton from '@/components/trybuna-content/trybuna-content-skeleton';
import {
    getChampionHistory,
    getDraftOps,
    getDraftOrder,
    getLatestResults,
    getLatestResultsRound
} from '@/services/trybuna';

export default async function TrybunaContentSuspense() {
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
                <TrybunaContentSkeleton
                    draftOps={draftOps}
                    resultsStage={resultsRound?.stage ?? null}
                    history={history}
                />
            }
        >
            <TrybunaContentDataFetcher
                results={results}
                orders={orders}
                history={history}
            />
        </Suspense>
    );
}
