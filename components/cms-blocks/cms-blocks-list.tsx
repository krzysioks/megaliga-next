import 'server-only';

import type { CmsBlocksListProps } from '@/components/cms-blocks/cms-blocks.types';

import { cn } from '@/utils/utils';

export default function CmsBlocksList(props: CmsBlocksListProps) {
    const { items, tag: List, start, listStyleType } = props;
    return (
        <List
            className={cn(
                'space-y-1 ps-6',
                List === 'ol' ? 'list-decimal' : 'list-disc'
            )}
            start={start}
            style={{ listStyleType }}
        >
            {items}
        </List>
    );
}
