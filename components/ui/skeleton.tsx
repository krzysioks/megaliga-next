import type { ComponentProps } from 'react';

import { cn } from '@/utils/utils';

export function Skeleton(props: ComponentProps<'div'>) {
    const { className, ...attributes } = props;

    return (
        <div
            data-slot="skeleton"
            className={cn(
                'rounded-md bg-muted/20 motion-safe:animate-pulse',
                className
            )}
            {...attributes}
        />
    );
}
