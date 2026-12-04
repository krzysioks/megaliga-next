interface MegaligaChampionHistoryEntry {
    seasonName: string;
    teamName: string;
    logoUrl: string;
}

interface GrandPrixChampionHistoryEntry {
    seasonName: string;
    coachName: string;
}

export type ChampionHistoryEntry =
    MegaligaChampionHistoryEntry | GrandPrixChampionHistoryEntry;

export interface ChampionHistoryProps {
    title: string;
    entries: readonly ChampionHistoryEntry[];
}
