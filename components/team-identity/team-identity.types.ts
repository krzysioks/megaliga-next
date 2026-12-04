export interface TeamIdentityProps {
    teamName: string;
    logoUrl?: string;
    layout: 'home' | 'away' | 'champion' | 'history';
}

export interface TeamIdentityLogoProps {
    logoUrl: string;
    initials: string;
    sizes: string;
    className: string;
}
