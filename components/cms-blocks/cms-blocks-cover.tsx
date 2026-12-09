import 'server-only';

import type { CmsBlocksLayoutBlockProps } from '@/components/cms-blocks/cms-blocks.types';

import Image from 'next/image';

import {
    DEFAULT_COVER_OPACITY,
    PANEL_IMAGE_SIZES
} from '@/components/cms-blocks/cms-blocks.constants';
import { getLayoutStyle } from '@/components/cms-blocks/cms-blocks.utils';

export default function CmsBlocksCover(
    props: CmsBlocksLayoutBlockProps<'cover'>
) {
    const { data, children } = props;

    return (
        <div
            className="relative isolate flex min-h-48 flex-col justify-center gap-3 overflow-hidden rounded-md p-4 text-white"
            style={{ ...getLayoutStyle(data), minHeight: data.minHeight }}
        >
            <Image
                alt=""
                className="-z-10 object-cover"
                fill
                sizes={PANEL_IMAGE_SIZES}
                src={data.file.url}
            />
            <div
                aria-hidden="true"
                className="absolute inset-0 -z-10 bg-black"
                style={{
                    backgroundColor: data.overlayColor,
                    opacity: data.overlayOpacity ?? DEFAULT_COVER_OPACITY
                }}
            />
            {children}
        </div>
    );
}
