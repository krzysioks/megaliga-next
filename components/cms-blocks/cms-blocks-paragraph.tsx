import 'server-only';

import type { CmsBlocksTextBlockProps } from '@/components/cms-blocks/cms-blocks.types';

export default function CmsBlocksParagraph(
    props: CmsBlocksTextBlockProps<'paragraph'>
) {
    const { data, text } = props;
    return (
        <p
            id={data.anchor}
            style={{ textAlign: data.alignment, fontSize: data.fontSize }}
        >
            {text}
        </p>
    );
}
