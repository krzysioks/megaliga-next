import 'server-only';

import type { CmsBlockProps } from '@/components/cms-blocks/cms-blocks.types';

import { renderRichText } from '@/components/cms-blocks/cms-blocks.utils';

export default function CmsBlocksAudio(props: CmsBlockProps<'audio'>) {
    const { data } = props;
    const caption = renderRichText(data.caption) ?? data.title;
    return (
        <figure className="space-y-2">
            <audio
                aria-label={data.title ?? 'Nagranie audio'}
                className="w-full max-w-full"
                controls
                preload="metadata"
                src={data.file.url}
            />
            {caption && <figcaption className="text-sm">{caption}</figcaption>}
        </figure>
    );
}
