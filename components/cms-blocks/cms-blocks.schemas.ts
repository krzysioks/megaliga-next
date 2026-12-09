import 'server-only';

import { z } from 'zod';

import {
    CMS_ANCHOR,
    CMS_COLOR,
    CMS_LENGTH,
    EMBED_PLAYER_PATHS
} from '@/components/cms-blocks/cms-blocks.constants';
import { blobImagePathSchema } from '@/utils/blob-image.utils';

const alignment = z.enum(['left', 'center', 'right']);
const color = z.string().regex(CMS_COLOR);
const length = z.string().regex(CMS_LENGTH);
const dimension = z.number().int().positive();
const percentage = z.number().gt(0).lte(100);
const label = z.string().trim().min(1);
const blocks = z.array(z.unknown());

const mediaUrl = z.string().refine(value => {
    if (/[\s\\]/u.test(value)) {
        return false;
    }

    return (
        /^\/(?!\/)/.test(value) ||
        (/^https?:\/\//i.test(value) && URL.canParse(value))
    );
});

const linkUrl = z.union([
    mediaUrl,
    z.string().regex(/^(?:#[^\s#]+|(?:mailto|tel):[^\s]+)$/i)
]);

const embedUrl = mediaUrl.refine(value => {
    if (!URL.canParse(value)) {
        return false;
    }

    const url = new URL(value);
    return (
        !url.username &&
        !url.password &&
        (EMBED_PLAYER_PATHS.get(url.origin)?.test(url.pathname) ?? false)
    );
});

const text = z.object({
    text: z.string(),
    alignment: z.enum(['left', 'center', 'right', 'justify']).optional(),
    fontSize: length.optional(),
    anchor: z.string().regex(CMS_ANCHOR).optional()
});

const header = text.extend({ level: z.number().int().min(1).max(6) });

export const listItemSchema = z.union([
    z.string(),
    z.object({
        content: z.string(),
        items: z.array(z.unknown()).optional()
    })
]);

const list = z.object({
    style: z.enum(['ordered', 'unordered']),
    items: z.array(z.unknown()),
    meta: z
        .object({
            start: z.number().int().optional(),
            counterType: z
                .enum([
                    'numeric',
                    'lower-roman',
                    'upper-roman',
                    'lower-alpha',
                    'upper-alpha'
                ])
                .optional()
        })
        .optional()
});

const quote = text.extend({
    caption: z.string().optional(),
    cite: mediaUrl.optional()
});

const rows = z.array(z.array(z.string()).min(1));
const tableOptions = z.object({
    caption: z.string().optional(),
    columnAlignments: z.array(alignment).optional(),
    stretched: z.boolean().optional()
});

const table = z.union([
    tableOptions.extend({
        content: rows.min(1),
        withHeadings: z.boolean().optional()
    }),
    tableOptions.extend({
        head: rows.optional(),
        body: rows.optional(),
        foot: rows.optional()
    })
]);

const mediaFile = z.object({ url: mediaUrl });
const imageFile = z.object({ url: blobImagePathSchema });
export const imageSchema = z.object({
    file: imageFile,
    alt: z.string().optional(),
    caption: z.string().optional(),
    width: dimension.optional(),
    height: dimension.optional(),
    alignment: alignment.optional(),
    withBorder: z.boolean().optional(),
    withBackground: z.boolean().optional(),
    stretched: z.boolean().optional()
});

const audio = z.object({
    file: mediaFile,
    title: label.optional(),
    caption: z.string().optional()
});

const video = audio.extend({
    poster: blobImagePathSchema.optional().catch(undefined),
    width: dimension.optional(),
    height: dimension.optional(),
    tracks: z
        .array(
            z.object({
                src: mediaUrl,
                label,
                srclang: label,
                kind: z.enum(['captions', 'subtitles'])
            })
        )
        .optional()
});

const file = z.object({
    file: mediaFile.extend({
        name: label.optional(),
        size: z.number().int().nonnegative().optional(),
        extension: z
            .string()
            .regex(/^[a-z0-9]+$/i)
            .optional()
    }),
    title: label.optional()
});

const layout = z.object({
    blocks,
    width: percentage.optional(),
    gap: length.optional(),
    padding: length.optional(),
    backgroundColor: color.optional(),
    alignment: alignment.optional()
});

const columns = layout.omit({ blocks: true }).extend({
    columns: z.array(z.object({ blocks, width: percentage.optional() }))
});

const media = z.discriminatedUnion('type', [
    z.object({ type: z.literal('image'), data: imageSchema }),
    z.object({ type: z.literal('audio'), data: audio }),
    z.object({ type: z.literal('video'), data: video })
]);

const mediaWithText = layout.extend({
    media,
    mediaPosition: z.enum(['left', 'right']).optional(),
    mediaWidth: percentage.optional()
});

const cover = layout.extend({
    file: imageFile,
    minHeight: length.optional(),
    overlayColor: color.optional(),
    overlayOpacity: z.number().min(0).max(1).optional()
});

// Standard tool fields are used where available. The added presentation fields
// describe only the attributes the public page can render.
export const cmsBlockSchema = z.discriminatedUnion('type', [
    z.object({ type: z.literal('paragraph'), data: text }),
    z.object({ type: z.literal('header'), data: header }),
    z.object({ type: z.literal('list'), data: list }),
    z.object({ type: z.literal('quote'), data: quote }),
    z.object({ type: z.literal('pullquote'), data: quote }),
    z.object({ type: z.literal('table'), data: table }),
    z.object({ type: z.literal('code'), data: z.object({ code: z.string() }) }),
    z.object({
        type: z.literal('preformatted'),
        data: text.pick({ text: true })
    }),
    z.object({
        type: z.literal('details'),
        data: z.object({ summary: label, blocks, open: z.boolean().optional() })
    }),
    z.object({ type: z.literal('image'), data: imageSchema }),
    z.object({
        type: z.literal('gallery'),
        data: z.object({
            images: z.array(z.unknown()),
            caption: z.string().optional()
        })
    }),
    z.object({ type: z.literal('audio'), data: audio }),
    z.object({ type: z.literal('video'), data: video }),
    z.object({
        type: z.literal('embed'),
        data: z.object({
            source: mediaUrl,
            embed: embedUrl.optional().catch(undefined),
            title: label.optional(),
            caption: z.string().optional(),
            width: dimension.optional(),
            height: dimension.optional()
        })
    }),
    z.object({ type: z.literal('attaches'), data: file }),
    z.object({
        type: z.literal('button'),
        data: z.object({
            text: label,
            url: linkUrl,
            alignment: alignment.optional()
        })
    }),
    z.object({ type: z.literal('group'), data: layout }),
    z.object({ type: z.literal('row'), data: layout }),
    z.object({ type: z.literal('stack'), data: layout }),
    z.object({ type: z.literal('columns'), data: columns }),
    z.object({ type: z.literal('mediaWithText'), data: mediaWithText }),
    z.object({ type: z.literal('cover'), data: cover }),
    z.object({ type: z.literal('delimiter'), data: z.object({}) }),
    z.object({ type: z.literal('spacer'), data: z.object({ height: length }) })
]);
