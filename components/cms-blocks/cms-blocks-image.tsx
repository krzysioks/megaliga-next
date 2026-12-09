import 'server-only';

import type { CmsBlockProps } from '@/components/cms-blocks/cms-blocks.types';

import Image from 'next/image';

import {
    DEFAULT_IMAGE_DIMENSIONS,
    IMAGE_ALIGNMENT,
    PANEL_IMAGE_SIZES
} from '@/components/cms-blocks/cms-blocks.constants';
import { renderRichText } from '@/components/cms-blocks/cms-blocks.utils';
import { cn } from '@/utils/utils';

export default function CmsBlocksImage(props: CmsBlockProps<'image'>) {
    const { data } = props;
    const caption = renderRichText(data.caption);
    return (
        <figure
            className={cn(
                'max-w-full space-y-2',
                !data.stretched && 'w-fit',
                IMAGE_ALIGNMENT[data.alignment ?? 'center']
            )}
        >
            <Image
                alt={data.alt ?? ''}
                className={cn(
                    'mx-auto block h-auto max-w-full rounded-md',
                    data.stretched && 'w-full',
                    data.withBorder && 'border border-primary/40',
                    data.withBackground && 'bg-black/25 p-2'
                )}
                height={data.height ?? DEFAULT_IMAGE_DIMENSIONS.height}
                loading="lazy"
                sizes={data.stretched ? PANEL_IMAGE_SIZES : undefined}
                src={data.file.url}
                width={data.width ?? DEFAULT_IMAGE_DIMENSIONS.width}
            />
            {caption && (
                <figcaption className="text-center text-sm">
                    {caption}
                </figcaption>
            )}
        </figure>
    );
}
