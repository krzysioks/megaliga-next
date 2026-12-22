import type { ReactNode } from 'react';

export interface BreadcrumbItemType {
    label: ReactNode;
    href?: string;
}

export interface BreadcrumbsProps {
    items: readonly BreadcrumbItemType[];
}
