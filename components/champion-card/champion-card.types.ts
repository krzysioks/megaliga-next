interface TeamChampionCardProps {
    title: string;
    teamName: string;
    logoUrl: string;
    compact?: boolean;
}

interface GrandPrixChampionCardProps {
    title: string;
    coachName: string;
}

export type ChampionCardProps =
    TeamChampionCardProps | GrandPrixChampionCardProps;
