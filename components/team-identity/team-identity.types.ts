import type { ImageProps } from 'next/image';

export interface TeamIdentityProps {
    teamName: string;
    logoUrl?: string;
    layout: 'home' | 'away' | 'champion' | 'history';
}

export interface TeamIdentityLogoProps {
    logoUrl: string;
    initials: string;
    sizes: string;
    loading: ImageProps['loading'];
    className: string;
}
