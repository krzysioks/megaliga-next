import 'server-only';

import type { CmsBlocksDetailsProps } from '@/components/cms-blocks/cms-blocks.types';

export default function CmsBlocksDetails(props: CmsBlocksDetailsProps) {
    const { data, summary, children } = props;
    return (
        <details
            className="rounded-md border border-primary/30 p-3"
            open={data.open}
        >
            <summary className="cursor-pointer font-semibold">
                {summary}
            </summary>
            <div className="mt-3 flex flex-col gap-3">{children}</div>
        </details>
    );
}
