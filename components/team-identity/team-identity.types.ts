import type { ImageProps } from 'next/image';

interface TeamIdentityBaseProps {
    teamName: string;
    logoUrl?: string;
}

interface StandardTeamIdentityProps extends TeamIdentityBaseProps {
    layout: 'home' | 'away' | 'champion' | 'history';
}

interface CompactChampionIdentityProps extends TeamIdentityBaseProps {
    layout: 'compactChampion';
    title: string;
}

export type TeamIdentityProps =
    StandardTeamIdentityProps | CompactChampionIdentityProps;

export interface TeamIdentityLogoProps {
    logoUrl: string;
    initials: string;
    sizes: string;
    loading: ImageProps['loading'];
    className: string;
}
