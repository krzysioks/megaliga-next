import type { MegaligaScoresCmsType } from '@/db/models/cms/megaliga-scores-cms';

export const RESULTS_E2E_ROUNDS = {
    regular: {
        path: '/wyniki/megaliga/kolejka/5',
        label: 'wyniki - 5 kolejka',
        menuLabel: 'Kolejka 5'
    },
    playoff: {
        path: '/wyniki/playoffs/kolejka/4',
        label: 'wyniki - 4 kolejka playoff',
        menuLabel: 'Kolejka 4'
    }
};

export const UNPUBLISHED_SCORE = '— : —';

export const RESULTS_E2E_CMS = {
    regular: 'Piąta kolejka · terminarz testowy',
    playoff: 'Czwarta kolejka playoff · terminarz testowy',
    lastPairing: 'Ostatni mecz · Rybnik – Leszno',
    corrected: 'Czwarta kolejka playoff · zmiana godziny',
    rescheduled: 'Czwarta kolejka playoff · nowa data'
};

export const RESULTS_E2E_CMS_RECORDS = {
    regular: {
        roundNumber: 5,
        seasonStage: 'regularSeason',
        content: {
            blocks: [
                RESULTS_E2E_CMS.regular,
                ...Array.from(
                    { length: 14 },
                    (_, index) => `Mecz ${index + 1} · Wrocław – Toruń`
                ),
                RESULTS_E2E_CMS.lastPairing
            ].map(text => ({ type: 'paragraph', data: { text } }))
        }
    },
    playoff: {
        roundNumber: 4,
        seasonStage: 'playoff',
        content: {
            blocks: [
                { type: 'paragraph', data: { text: RESULTS_E2E_CMS.playoff } }
            ]
        }
    }
} satisfies Record<string, MegaligaScoresCmsType>;
