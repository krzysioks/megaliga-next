'use client';

import { useState } from 'react';

export const useTeamIdentityLogo = (logoUrl: string) => {
    const [hasLoadError, setHasLoadError] = useState(false);
    const showLogo = Boolean(logoUrl) && !hasLoadError;

    const handleLoadError = () => {
        setHasLoadError(true);
    };

    return { showLogo, handleLoadError };
};
