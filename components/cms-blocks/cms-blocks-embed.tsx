import 'server-only';

import type { CmsBlockProps } from '@/components/cms-blocks/cms-blocks.types';

import { renderRichText } from '@/components/cms-blocks/cms-blocks.utils';

export default function CmsBlocksEmbed(props: CmsBlockProps<'embed'>) {
    const { data } = props;
    const caption = renderRichText(data.caption);
    const aspectRatio =
        data.width && data.height ? data.width / data.height : undefined;
    return (
        <figure className="space-y-2">
            {data.embed && (
                <iframe
                    allowFullScreen
                    className="aspect-video w-full rounded-md"
                    loading="lazy"
                    referrerPolicy="strict-origin-when-cross-origin"
                    sandbox="allow-same-origin allow-scripts allow-presentation"
                    src={data.embed}
                    style={{ aspectRatio, maxWidth: data.width }}
                    title={data.title ?? 'Materiał osadzony'}
                />
            )}
            <figcaption className="space-y-1 text-sm">
                {caption && <p>{caption}</p>}
                <a className="underline underline-offset-4" href={data.source}>
                    {data.title ?? 'Otwórz materiał źródłowy'}
                </a>
            </figcaption>
        </figure>
    );
}
