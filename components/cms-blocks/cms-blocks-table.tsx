import 'server-only';

import type { CmsBlocksTableProps } from '@/components/cms-blocks/cms-blocks.types';

import { useId } from 'react';

import { CMS_TABLE_LABEL } from '@/components/cms-blocks/cms-blocks.constants';
import {
    renderRichText,
    renderTableRows
} from '@/components/cms-blocks/cms-blocks.utils';
import { cn } from '@/utils/utils';

export default function CmsBlocksTable(props: CmsBlocksTableProps) {
    const {
        data,
        sections: { head, body, foot }
    } = props;
    const captionId = useId();
    const alignments = data.columnAlignments;
    const caption = renderRichText(data.caption);
    return (
        <div
            aria-label={caption ? undefined : CMS_TABLE_LABEL}
            aria-labelledby={caption ? captionId : undefined}
            className="scrollbar-panel max-w-full overflow-x-auto"
            role="region"
            tabIndex={0}
        >
            <table
                className={cn(
                    'border-collapse text-sm',
                    data.stretched && 'w-full'
                )}
            >
                {caption && (
                    <caption
                        className="pb-2 text-start font-semibold"
                        id={captionId}
                    >
                        {caption}
                    </caption>
                )}
                {!!head?.length && (
                    <thead>
                        {renderTableRows({
                            rows: head,
                            alignments,
                            heading: true
                        })}
                    </thead>
                )}
                <tbody>{renderTableRows({ rows: body, alignments })}</tbody>
                {!!foot?.length && (
                    <tfoot>{renderTableRows({ rows: foot, alignments })}</tfoot>
                )}
            </table>
        </div>
    );
}
