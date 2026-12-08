import type { TeamIdentityProps } from '@/components/team-identity/team-identity.types';

import TeamIdentityLogo from '@/components/team-identity/team-identity-logo';
import { TEAM_LOGO_SIZES } from '@/components/team-identity/team-identity.constants';
import { getTeamInitials } from '@/components/team-identity/team-identity.utils';
import { blobImagePathSchema } from '@/utils/blob-image.utils';
import { cn } from '@/utils/utils';

export default function TeamIdentity(props: TeamIdentityProps) {
    const { teamName, logoUrl = '', layout } = props;
    const isMatchLayout = layout === 'home' || layout === 'away';
    const sizes = TEAM_LOGO_SIZES[isMatchLayout ? 'match' : layout];
    const initials = getTeamInitials(teamName);
    // Keep initials visible when a saved logo path cannot be served by the Blob rewrite.
    const imagePath = blobImagePathSchema.safeParse(logoUrl).data ?? '';

    return (
        <span
            className={cn(
                'flex min-w-0 items-center gap-1.5 sm:gap-2',
                isMatchLayout && 'min-h-8 rounded-md bg-panel-surface',
                layout === 'away' && 'flex-row-reverse text-right',
                layout === 'champion' && 'justify-center lg:flex-col',
                layout === 'history' && 'flex-col'
            )}
        >
            <TeamIdentityLogo
                key={imagePath}
                logoUrl={imagePath}
                initials={initials}
                sizes={sizes}
                loading={layout === 'champion' ? 'eager' : 'lazy'}
                className={cn(
                    isMatchLayout &&
                        'w-7 self-stretch sm:h-9 sm:w-10 sm:self-center',
                    layout === 'home' && 'rounded-l-md',
                    layout === 'away' && 'rounded-r-md',
                    layout === 'champion' &&
                        'size-10 rounded-full sm:size-12 lg:size-24',
                    layout === 'history' && 'size-25 rounded-full'
                )}
            />
            <span className="min-w-0 wrap-anywhere whitespace-normal">
                {teamName}
            </span>
        </span>
    );
}
