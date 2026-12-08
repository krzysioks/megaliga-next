import type { PageHeadingProps } from '@/components/page-heading/page-heading.types';

import { cn } from '@/utils/utils';

export default function PageHeading(props: PageHeadingProps) {
    const { children, className } = props;

    return (
        <h1
            className={cn(
                'text-2xl font-bold text-primary sm:text-3xl',
                className
            )}
        >
            {children}
        </h1>
    );
}
