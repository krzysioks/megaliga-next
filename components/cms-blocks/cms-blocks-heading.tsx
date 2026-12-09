import 'server-only';

import type { CmsBlocksTextBlockProps } from '@/components/cms-blocks/cms-blocks.types';

import {
    HEADING_SIZES,
    HEADING_TAGS
} from '@/components/cms-blocks/cms-blocks.constants';
import { cn } from '@/utils/utils';

export default function CmsBlocksHeading(
    props: CmsBlocksTextBlockProps<'header'>
) {
    const { data, text } = props;
    const Heading = HEADING_TAGS[data.level - 1];
    return (
        <Heading
            className={cn(
                'mt-3 scroll-mt-6 font-bold',
                HEADING_SIZES[data.level - 1]
            )}
            id={data.anchor}
            style={{ textAlign: data.alignment, fontSize: data.fontSize }}
        >
            {text}
        </Heading>
    );
}
