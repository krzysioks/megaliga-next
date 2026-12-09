import 'server-only';

import type { CmsBlocksColumnsProps } from '@/components/cms-blocks/cms-blocks.types';

import { ROW_ALIGNMENT } from '@/components/cms-blocks/cms-blocks.constants';
import {
    getLayoutStyle,
    getColumnStyle
} from '@/components/cms-blocks/cms-blocks.utils';
import { cn } from '@/utils/utils';

export default function CmsBlocksColumns(props: CmsBlocksColumnsProps) {
    const { data, columns } = props;

    return (
        <div
            className={cn(
                'flex flex-col gap-4 lg:flex-row',
                ROW_ALIGNMENT[data.alignment ?? 'left']
            )}
            style={getLayoutStyle(data)}
        >
            {columns.map(({ width, children }, index) => {
                return (
                    <div
                        className="flex min-w-0 flex-1 flex-col gap-3"
                        key={index}
                        style={getColumnStyle(width)}
                    >
                        {children}
                    </div>
                );
            })}
        </div>
    );
}
