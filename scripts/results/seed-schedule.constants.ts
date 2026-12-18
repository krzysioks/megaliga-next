import type { SeedScheduleType } from '@/scripts/results/seed-schedule.types';

export const DEV_DATABASE_NAME = 'db-megaliga-next-dev';
export const DUPLICATE_KEY_CODE = 11000;

// Stable IDs prevent concurrent seed runs from inserting two copies.
export const ROUND_SCHEDULES: SeedScheduleType[] = [
    {
        id: '202604100000000000000001',
        label: 'Megaliga round 1',
        roundNumber: 1,
        seasonStage: 'regularSeason',
        // https://megaliga.eu/megaliga/kolejka-i/
        lines: [
            'Ekstraliga · 1. kolejka · 10 i 12 kwietnia 2026',
            'Bayersystem GKM Grudziądz — Gezet Stal Gorzów',
            'Fogo Unia Leszno — Krono-Plast Włókniarz Częstochowa',
            'Orlen Oil Motor Lublin — Pres Grupa Deweloperska Toruń',
            'Betard Sparta Wrocław — Stelmet Falubaz Zielona Góra'
        ]
    },
    {
        id: '202609060000000000000001',
        label: 'Playoff round 1',
        roundNumber: 1,
        seasonStage: 'playoff',
        // https://ekstraliga.pl/services/terminarz-i-wyniki/pgee/2026
        lines: [
            'Ekstraliga · pierwsze mecze półfinałowe · 6 września 2026',
            '17:00 · Fogo Unia Leszno — Betard Sparta Wrocław',
            '19:30 · Orlen Oil Motor Lublin — Pres Grupa Deweloperska Toruń'
        ]
    }
];
