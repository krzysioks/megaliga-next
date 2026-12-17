import 'server-only';

import type { CmsBlocksProps } from '@/components/cms-blocks/cms-blocks.types';

import { CMS_BLOCK_RENDERERS } from '@/components/cms-blocks/cms-blocks-renderers.constants';
import { renderCmsBlocks } from '@/components/cms-blocks/cms-blocks.utils';

export default function CmsBlocks(props: CmsBlocksProps) {
    const { blocks, className, scrollRegionLabel } = props;
    const renderedBlocks = renderCmsBlocks({
        blocks,
        depth: 0,
        renderers: CMS_BLOCK_RENDERERS
    });
    if (!renderedBlocks.length) {
        return null;
    }

    return (
        <article
            className={className}
            role={scrollRegionLabel ? 'region' : undefined}
            aria-label={scrollRegionLabel}
            tabIndex={scrollRegionLabel ? 0 : undefined}
        >
            {renderedBlocks}
        </article>
    );
}
