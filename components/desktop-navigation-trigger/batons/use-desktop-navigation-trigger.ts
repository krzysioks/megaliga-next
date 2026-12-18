'use client';

import type { UseDesktopNavigationTriggerProps } from '@/components/desktop-navigation-trigger/desktop-navigation-trigger.types';

import { usePathname } from 'next/navigation';

export const useDesktopNavigationTrigger = (
    props: UseDesktopNavigationTriggerProps
) => {
    const { childHrefs } = props;
    const pathname = usePathname();
    const isActive = childHrefs.includes(pathname);

    return { isActive };
};
