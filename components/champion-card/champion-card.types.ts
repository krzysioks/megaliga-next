interface TeamChampionCardProps {
    title: string;
    teamName: string;
    logoUrl: string;
}

interface GrandPrixChampionCardProps {
    title: string;
    coachName: string;
}

export type ChampionCardProps =
    TeamChampionCardProps | GrandPrixChampionCardProps;
