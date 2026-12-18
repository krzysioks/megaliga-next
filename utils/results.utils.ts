import 'server-only';

import type { ResultsRoundParamsType } from '@/types';

import { notFound } from 'next/navigation';

import { RESULT_STAGES } from '@/constants/site-navigation.constants';

export function getResultsRound(params: ResultsRoundParamsType) {
    const resultStage = RESULT_STAGES.find(item => item.slug === params.stage);
    const round = params.round;

    if (!resultStage || !resultStage.rounds.includes(round)) {
        notFound();
    }

    const isPlayoff = resultStage.slug === 'playoffs';

    return {
        resultStage,
        round,
        isPlayoff,
        label: `wyniki - ${round} kolejka${isPlayoff ? ' playoff' : ''}`,
        href: `/wyniki/${resultStage.slug}/kolejka/${round}`
    };
}
