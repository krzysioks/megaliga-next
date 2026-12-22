import 'server-only';

import type { ResultsRoundParamsType } from '@/types';
import type { MatchRouteEntryType } from '@/utils/results.types';

import { notFound } from 'next/navigation';

import { RESULT_STAGES } from '@/constants/site-navigation.constants';

function slugifyTeamName(teamName: string) {
    return teamName
        .toLowerCase()
        .normalize('NFD')
        .replace(/\p{M}/gu, '')
        .replace(/ł/g, 'l')
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '');
}

export function getMatchRouteKeys(matches: readonly MatchRouteEntryType[]) {
    const slugs = matches.map(match => {
        const home = slugifyTeamName(match.userOne.teamName);
        const away = slugifyTeamName(match.userTwo.teamName);

        return home && away ? `${home}-vs-${away}` : null;
    });

    return matches.map((match, index) => {
        const slug = slugs[index];

        // Normalized names can collide. An ID still identifies one specific match.
        return slug && slugs.indexOf(slug) === slugs.lastIndexOf(slug)
            ? slug
            : match.id;
    });
}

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
