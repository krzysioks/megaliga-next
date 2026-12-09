import 'server-only';

import type { CmsBlockProps } from '@/components/cms-blocks/cms-blocks.types';

import { renderRichText } from '@/components/cms-blocks/cms-blocks.utils';

export default function CmsBlocksVideo(props: CmsBlockProps<'video'>) {
    const { data } = props;
    const caption = renderRichText(data.caption) ?? data.title;
    return (
        <figure className="space-y-2">
            <video
                aria-label={data.title ?? 'Nagranie wideo'}
                className="block h-auto max-w-full rounded-md"
                controls
                height={data.height}
                poster={data.poster}
                preload="metadata"
                src={data.file.url}
                width={data.width}
            >
                {data.tracks?.map(({ src, label, srclang, kind }) => {
                    return (
                        <track
                            key={`${src}:${srclang}`}
                            kind={kind}
                            label={label}
                            src={src}
                            srcLang={srclang}
                        />
                    );
                })}
            </video>
            {caption && <figcaption className="text-sm">{caption}</figcaption>}
        </figure>
    );
}
