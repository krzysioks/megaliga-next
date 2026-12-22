import type { PageHeadingProps } from '@/components/page-heading/page-heading.types';

import { cn } from '@/utils/utils';

export default function PageHeading(props: PageHeadingProps) {
    const { children, className, level = 1 } = props;
    const Heading = level === 1 ? 'h1' : 'h2';

    return (
        <Heading
            className={cn(
                'text-2xl font-bold text-primary sm:text-3xl',
                className
            )}
        >
            {children}
        </Heading>
    );
}
