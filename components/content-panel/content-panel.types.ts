import type { ReactNode } from 'react';

export interface ContentPanelProps {
    title: string;
    children: ReactNode;
    headingLevel?: 2 | 3;
    compact?: boolean;
    className?: string;
    titleClassName?: string;
}
