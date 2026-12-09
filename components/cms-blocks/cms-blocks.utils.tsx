import 'server-only';

import type {
    CmsBlockDataType,
    CmsBlocksChildBlocksParamsType,
    CmsBlocksLayoutStyleType,
    CmsBlocksListItemsParamsType,
    CmsBlocksListProps,
    CmsBlocksRenderBlockParamsType,
    CmsBlocksTableRowsParamsType,
    CmsBlocksTableSectionsType
} from '@/components/cms-blocks/cms-blocks.types';
import type { ReactNode } from 'react';

import { Fragment } from 'react';
import sanitizeHtml from 'sanitize-html';

import CmsBlocksList from '@/components/cms-blocks/cms-blocks-list';
import CmsBlocksRichText from '@/components/cms-blocks/cms-blocks-rich-text';
import {
    CMS_ANCHOR,
    INLINE_FORMATTING,
    INLINE_STYLES,
    LIST_STYLES,
    MAX_BLOCK_DEPTH
} from '@/components/cms-blocks/cms-blocks.constants';
import {
    cmsBlockSchema,
    imageSchema,
    listItemSchema
} from '@/components/cms-blocks/cms-blocks.schemas';

export function renderCmsBlocks(
    params: CmsBlocksChildBlocksParamsType
): ReactNode[] {
    if (params.depth >= MAX_BLOCK_DEPTH) {
        return [];
    }

    return params.blocks.flatMap((source, index) => {
        const result = cmsBlockSchema.safeParse(source);
        if (!result.success) {
            return [];
        }

        const content = renderBlock({
            block: result.data,
            depth: params.depth,
            renderers: params.renderers
        });
        return content ? [<Fragment key={index}>{content}</Fragment>] : [];
    });
}

function renderBlock(params: CmsBlocksRenderBlockParamsType): ReactNode {
    const { type, data } = params.block;
    const renderers = params.renderers;
    const renderChildren = (blocks: unknown[]) => {
        return renderCmsBlocks({ blocks, depth: params.depth + 1, renderers });
    };

    switch (type) {
        case 'paragraph': {
            const text = renderRichText(data.text);
            return (
                text && <renderers.CmsBlocksParagraph data={data} text={text} />
            );
        }
        case 'header': {
            const text = renderRichText(data.text);
            return (
                text && <renderers.CmsBlocksHeading data={data} text={text} />
            );
        }
        case 'list': {
            const list = prepareList(data);
            return list && <CmsBlocksList {...list} />;
        }
        case 'quote':
        case 'pullquote': {
            const text = renderRichText(data.text);
            return (
                text && (
                    <renderers.CmsBlocksQuote
                        data={data}
                        pullquote={type === 'pullquote'}
                        text={text}
                    />
                )
            );
        }
        case 'table': {
            const sections = getTableSections(data);
            return sections.head?.length ||
                sections.body?.length ||
                sections.foot?.length ? (
                <renderers.CmsBlocksTable data={data} sections={sections} />
            ) : null;
        }
        case 'code':
            return data.code ? <renderers.CmsBlocksCode data={data} /> : null;
        case 'preformatted':
            return data.text ? (
                <renderers.CmsBlocksPreformatted data={data} />
            ) : null;
        case 'details': {
            const summary = renderRichText(data.summary);
            const children = renderChildren(data.blocks);
            return summary && children.length ? (
                <renderers.CmsBlocksDetails data={data} summary={summary}>
                    {children}
                </renderers.CmsBlocksDetails>
            ) : null;
        }
        case 'image':
            return <renderers.CmsBlocksImage data={data} />;
        case 'gallery': {
            const images = data.images.flatMap(image => {
                const parsed = imageSchema.safeParse(image);
                return parsed.success ? [parsed.data] : [];
            });
            return images.length ? (
                <renderers.CmsBlocksGallery
                    caption={data.caption}
                    images={images}
                />
            ) : null;
        }
        case 'audio':
            return <renderers.CmsBlocksAudio data={data} />;
        case 'video':
            return <renderers.CmsBlocksVideo data={data} />;
        case 'embed':
            return <renderers.CmsBlocksEmbed data={data} />;
        case 'attaches':
            return <renderers.CmsBlocksFile data={data} />;
        case 'button':
            return <renderers.CmsBlocksButton data={data} />;
        case 'group':
        case 'row':
        case 'stack': {
            const children = renderChildren(data.blocks);
            return children.length ? (
                <renderers.CmsBlocksLayout data={data} row={type === 'row'}>
                    {children}
                </renderers.CmsBlocksLayout>
            ) : null;
        }
        case 'columns': {
            const columns = data.columns.flatMap(({ blocks, width }) => {
                const children = renderChildren(blocks);
                return children.length ? [{ children, width }] : [];
            });
            return columns.length ? (
                <renderers.CmsBlocksColumns data={data} columns={columns} />
            ) : null;
        }
        case 'mediaWithText':
            return (
                <renderers.CmsBlocksMediaWithText data={data}>
                    {renderChildren(data.blocks)}
                </renderers.CmsBlocksMediaWithText>
            );
        case 'cover':
            return (
                <renderers.CmsBlocksCover data={data}>
                    {renderChildren(data.blocks)}
                </renderers.CmsBlocksCover>
            );
        case 'delimiter':
            return <renderers.CmsBlocksDelimiter />;
        case 'spacer':
            return <renderers.CmsBlocksSpacer data={data} />;
    }
}

export function getLayoutStyle(data: CmsBlocksLayoutStyleType) {
    const { width, alignment = 'left' } = data;
    return {
        backgroundColor: data.backgroundColor,
        gap: data.gap,
        padding: data.padding,
        textAlign: data.alignment,
        width: width ? '100%' : undefined,
        maxWidth: width ? `${width}%` : undefined,
        marginInlineStart: width && alignment !== 'left' ? 'auto' : undefined,
        marginInlineEnd: width && alignment !== 'right' ? 'auto' : undefined
    };
}

export function getColumnStyle(width?: number) {
    return width ? { flexBasis: `${width}%`, flexGrow: 0 } : undefined;
}

function prepareListItems(
    params: CmsBlocksListItemsParamsType
): CmsBlocksListProps | null {
    if (params.depth >= MAX_BLOCK_DEPTH) {
        return null;
    }

    const renderedItems = params.items.flatMap((item, index) => {
        const parsed = listItemSchema.safeParse(item);
        if (!parsed.success) {
            return [];
        }

        const value = parsed.data;
        const text = renderRichText(
            typeof value === 'string' ? value : value.content
        );
        const nested =
            typeof value !== 'string' && value.items?.length
                ? prepareListItems({
                      items: value.items,
                      tag: params.tag,
                      listStyleType: params.listStyleType,
                      depth: params.depth + 1
                  })
                : null;
        return text || nested
            ? [
                  <li key={index}>
                      {text}
                      {nested && <CmsBlocksList {...nested} />}
                  </li>
              ]
            : [];
    });

    return renderedItems.length
        ? {
              items: renderedItems,
              tag: params.tag,
              listStyleType: params.listStyleType,
              start: params.start
          }
        : null;
}

export function prepareList(data: CmsBlockDataType<'list'>) {
    const counter = data.meta?.counterType;
    return prepareListItems({
        items: data.items,
        tag: data.style === 'ordered' ? 'ol' : 'ul',
        depth: 0,
        listStyleType:
            data.style === 'ordered' && counter
                ? LIST_STYLES[counter]
                : undefined,
        start: data.style === 'ordered' ? data.meta?.start : undefined
    });
}

function filterInlineStyle(style = '') {
    // The sanitizer's CSS parser generates random IDs, which Next cannot prerender.
    const safeStyles = new Map<string, string>();
    for (const declaration of style.split(';')) {
        const separator = declaration.indexOf(':');
        const property = declaration.slice(0, separator).trim().toLowerCase();
        const value = declaration.slice(separator + 1).trim();
        if (separator > 0 && INLINE_STYLES.get(property)?.test(value)) {
            safeStyles.set(property, value);
        }
    }

    return [...safeStyles]
        .map(([property, value]) => `${property}:${value}`)
        .join(';');
}

function filterInlineAttributes(
    tagName: string,
    attributes: Record<string, string>
) {
    const { id, name, style, ...rest } = attributes;
    const anchor = id ?? name;
    const safeStyle = filterInlineStyle(style);
    return {
        tagName,
        attribs: {
            ...rest,
            ...(tagName === 'a' &&
                anchor &&
                CMS_ANCHOR.test(anchor) && { id: anchor }),
            ...(safeStyle && { style: safeStyle })
        }
    };
}

export function renderRichText(text = '') {
    const html = sanitizeHtml(text, {
        ...INLINE_FORMATTING,
        transformTags: { '*': filterInlineAttributes }
    });
    if (
        !html.replace(/<[^>]+>/g, '').trim() &&
        !/<br\b|\bid=|\u00a0|&nbsp;/.test(html)
    ) {
        return null;
    }

    return <CmsBlocksRichText html={html} />;
}

export function renderTableRows(params: CmsBlocksTableRowsParamsType) {
    const Cell = params.heading ? 'th' : 'td';
    return params.rows?.map((row, rowIndex) => {
        return (
            <tr key={rowIndex}>
                {row.map((cell, cellIndex) => {
                    return (
                        <Cell
                            className="min-w-32 max-w-80 border border-primary/30 px-3 py-2 align-top"
                            key={cellIndex}
                            scope={params.heading ? 'col' : undefined}
                            style={{
                                textAlign:
                                    params.alignments?.[cellIndex] ?? 'left'
                            }}
                        >
                            {renderRichText(cell)}
                        </Cell>
                    );
                })}
            </tr>
        );
    });
}

export function getTableSections(
    data: CmsBlockDataType<'table'>
): CmsBlocksTableSectionsType {
    if ('content' in data) {
        return {
            head: data.withHeadings ? data.content.slice(0, 1) : [],
            body: data.withHeadings ? data.content.slice(1) : data.content
        };
    }

    return data;
}
