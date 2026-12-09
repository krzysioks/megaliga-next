import 'server-only';

import type { CmsBlocksGalleryProps } from '@/components/cms-blocks/cms-blocks.types';

import CmsBlocksImage from '@/components/cms-blocks/cms-blocks-image';
import { renderRichText } from '@/components/cms-blocks/cms-blocks.utils';

export default function CmsBlocksGallery(props: CmsBlocksGalleryProps) {
    const { images, caption } = props;
    const captionContent = renderRichText(caption);
    return (
        <figure className="space-y-2">
            <div className="grid items-start grid-cols-[repeat(auto-fit,minmax(min(100%,12rem),1fr))] gap-3">
                {images.map((image, index) => {
                    return <CmsBlocksImage data={image} key={index} />;
                })}
            </div>
            {captionContent && (
                <figcaption className="text-center text-sm">
                    {captionContent}
                </figcaption>
            )}
        </figure>
    );
}
