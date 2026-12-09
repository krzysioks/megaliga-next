import 'server-only';

import type { CmsBlocksLayoutProps } from '@/components/cms-blocks/cms-blocks.types';

import { ROW_ALIGNMENT } from '@/components/cms-blocks/cms-blocks.constants';
import { getLayoutStyle } from '@/components/cms-blocks/cms-blocks.utils';
import { cn } from '@/utils/utils';

export default function CmsBlocksLayout(props: CmsBlocksLayoutProps) {
    const { data, row, children } = props;

    return (
        <div
            className={cn(
                'flex flex-col gap-3',
                row && 'lg:flex-row lg:flex-wrap lg:items-center',
                row && ROW_ALIGNMENT[data.alignment ?? 'left']
            )}
            style={getLayoutStyle(data)}
        >
            {children}
        </div>
    );
}
