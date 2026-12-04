import type { TeamIdentityProps } from '@/components/team-identity/team-identity.types';

import TeamIdentityLogo from '@/components/team-identity/team-identity-logo';
import { TEAM_IDENTITY_LAYOUTS } from '@/components/team-identity/team-identity.constants';
import { getTeamInitials } from '@/components/team-identity/team-identity.utils';
import { blobImagePathSchema } from '@/utils/blob-image.utils';
import { cn } from '@/utils/utils';

export default function TeamIdentity(props: TeamIdentityProps) {
    const { teamName, logoUrl = '', layout } = props;
    const { container, logo, sizes } = TEAM_IDENTITY_LAYOUTS[layout];
    const initials = getTeamInitials(teamName);
    // Keep initials visible when a saved logo path cannot be served by the Blob rewrite.
    const imagePath = blobImagePathSchema.safeParse(logoUrl).data ?? '';

    return (
        <span
            className={cn(
                'flex min-w-0 items-center gap-1.5 sm:gap-2',
                container
            )}
        >
            <TeamIdentityLogo
                key={imagePath}
                logoUrl={imagePath}
                initials={initials}
                sizes={sizes}
                className={logo}
            />
            <span className="min-w-0 wrap-anywhere whitespace-normal">
                {teamName}
            </span>
        </span>
    );
}
