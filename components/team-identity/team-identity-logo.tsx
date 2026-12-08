'use client';

import type { TeamIdentityLogoProps } from '@/components/team-identity/team-identity.types';

import Image from 'next/image';

import { useTeamIdentityLogo } from '@/components/team-identity/batons/use-team-identity-logo';
import { cn } from '@/utils/utils';

export default function TeamIdentityLogo(props: TeamIdentityLogoProps) {
    const { logoUrl, initials, sizes, loading, className } = props;
    const { showLogo, handleLoadError } = useTeamIdentityLogo(logoUrl);

    return (
        <span
            aria-hidden="true"
            className={cn(
                'relative isolate grid shrink-0 place-items-center overflow-hidden bg-panel-surface text-xs font-semibold',
                className
            )}
        >
            {showLogo ? (
                <Image
                    src={logoUrl}
                    alt=""
                    fill
                    sizes={sizes}
                    loading={loading}
                    className="object-cover"
                    onError={handleLoadError}
                />
            ) : (
                initials
            )}
        </span>
    );
}
