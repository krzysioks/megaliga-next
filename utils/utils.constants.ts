import type { SetPlayEnumType } from '@/db/models/schema.types';

export const BLOB_IMAGE_PATH_PREFIX = '/media/';
export const PUBLIC_BLOB_HOST_SUFFIX = '.public.blob.vercel-storage.com';
export const MAX_IMAGE_URL_LENGTH = 2048;
export const MATCHUP_FALLBACK_LABEL = 'mecz';

export const PLAYER_ROLE_LABELS = [
    ['pn', 'PN'],
    ['kb', 'KB'],
    ['p', 'P']
] as const;

export const SET_PLAY_SHORT_LABELS: Record<SetPlayEnumType, string> = {
    gwarancjaStartow: 'GS',
    koloFortunyNorbiego: 'KFN',
    remis: 'Remis',
    rezerwa: 'Rezerwa',
    rezerwaGielda: 'Rezerwa Giełda',
    mortalKombatCombo: 'MKC',
    muchomor: 'Muchomor',
    ncd: 'NCD',
    ncd6: 'NCD6',
    spartacus: 'Spartacus',
    pijanyCieslak: 'Pijany Cieślak',
    brudnaPala: 'Brudna Pała',
    pauloSousa: 'Paulo Sousa',
    ryszardKowalski: 'Ryszard Kowalski',
    typer: 'Typer',
    taktyczna: 'Taktyczna',
    awatar: 'Awatar'
};
