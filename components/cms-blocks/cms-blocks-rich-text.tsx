import 'server-only';

import type { CmsBlocksRichTextProps } from '@/components/cms-blocks/cms-blocks.types';

export default function CmsBlocksRichText(props: CmsBlocksRichTextProps) {
    const { html } = props;

    return (
        <span
            className="[&_a]:underline [&_a]:underline-offset-4"
            dangerouslySetInnerHTML={{ __html: html }}
        />
    );
}
