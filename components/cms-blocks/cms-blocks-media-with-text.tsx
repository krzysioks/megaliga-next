import 'server-only';

import type { CmsBlocksLayoutBlockProps } from '@/components/cms-blocks/cms-blocks.types';

import CmsBlocksAudio from '@/components/cms-blocks/cms-blocks-audio';
import CmsBlocksImage from '@/components/cms-blocks/cms-blocks-image';
import CmsBlocksVideo from '@/components/cms-blocks/cms-blocks-video';
import {
    getLayoutStyle,
    getColumnStyle
} from '@/components/cms-blocks/cms-blocks.utils';

export default function CmsBlocksMediaWithText(
    props: CmsBlocksLayoutBlockProps<'mediaWithText'>
) {
    const { data, children } = props;
    const { media, mediaPosition, mediaWidth } = data;
    const mediaColumn = (
        <div className="min-w-0 flex-1" style={getColumnStyle(mediaWidth)}>
            {media.type === 'image' && <CmsBlocksImage data={media.data} />}
            {media.type === 'audio' && <CmsBlocksAudio data={media.data} />}
            {media.type === 'video' && <CmsBlocksVideo data={media.data} />}
        </div>
    );
    const textColumn = children.length > 0 && (
        <div className="flex min-w-0 flex-1 flex-col gap-3">{children}</div>
    );

    return (
        <div
            className="flex flex-col gap-4 lg:flex-row lg:items-center"
            style={getLayoutStyle(data)}
        >
            {mediaPosition === 'right' ? (
                <>
                    {textColumn}
                    {mediaColumn}
                </>
            ) : (
                <>
                    {mediaColumn}
                    {textColumn}
                </>
            )}
        </div>
    );
}
