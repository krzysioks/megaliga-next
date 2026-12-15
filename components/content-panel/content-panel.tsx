import type { ContentPanelProps } from '@/components/content-panel/content-panel.types';

import { cn } from '@/utils/utils';

export default function ContentPanel(props: ContentPanelProps) {
    const {
        title,
        children,
        headingLevel = 2,
        compact = false,
        className,
        titleClassName
    } = props;
    const Heading = headingLevel === 2 ? 'h2' : 'h3';

    return (
        <section
            className={cn(
                'flex min-w-0 flex-col gap-3 rounded-xl bg-panel-surface p-4 text-primary lg:gap-4 lg:p-6',
                compact && 'px-2',
                className
            )}
        >
            <Heading
                className={cn(
                    'text-base font-semibold lg:text-lg',
                    titleClassName
                )}
            >
                {title}
            </Heading>
            {children}
        </section>
    );
}
