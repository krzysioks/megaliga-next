import 'server-only';

import type { ZasadyContentProps } from '@/components/zasady-content/zasady-content.types';

import { CmsBlocks } from '@/components/cms-blocks';

export default function ZasadyContent(props: ZasadyContentProps) {
    const { content } = props;
    if (!Array.isArray(content?.blocks)) {
        return null;
    }

    return (
        <CmsBlocks
            blocks={content.blocks}
            className="flex min-w-0 flex-col gap-3 rounded-xl bg-panel-surface p-4 leading-relaxed text-white wrap-anywhere lg:gap-4 lg:p-6"
        />
    );
}
