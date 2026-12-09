import 'server-only';

import type { CmsBlocksQuoteProps } from '@/components/cms-blocks/cms-blocks.types';

import { renderRichText } from '@/components/cms-blocks/cms-blocks.utils';
import { cn } from '@/utils/utils';

export default function CmsBlocksQuote(props: CmsBlocksQuoteProps) {
    const { data, text, pullquote } = props;
    const caption = renderRichText(data.caption);
    return (
        <figure
            className={cn(
                'space-y-2 border-primary/60 p-4',
                pullquote
                    ? 'border-y text-center text-xl font-semibold'
                    : 'border-s-4 italic'
            )}
            id={data.anchor}
            style={{ textAlign: data.alignment, fontSize: data.fontSize }}
        >
            <blockquote cite={data.cite}>{text}</blockquote>
            {caption && (
                <figcaption className="text-sm">
                    <cite>{caption}</cite>
                </figcaption>
            )}
        </figure>
    );
}
