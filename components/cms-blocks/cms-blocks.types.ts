import type { CMS_BLOCK_RENDERERS } from '@/components/cms-blocks/cms-blocks-renderers.constants';
import type { cmsBlockSchema } from '@/components/cms-blocks/cms-blocks.schemas';
import type { ReactElement, ReactNode } from 'react';
import type { z } from 'zod';

export type CmsBlockType = z.infer<typeof cmsBlockSchema>;

export type CmsBlockDataType<Kind extends CmsBlockType['type']> = Extract<
    CmsBlockType,
    { type: Kind }
>['data'];

export interface CmsBlockProps<Kind extends CmsBlockType['type']> {
    data: CmsBlockDataType<Kind>;
}

export interface CmsBlocksTextBlockProps<
    Kind extends 'paragraph' | 'header'
> extends CmsBlockProps<Kind> {
    text: ReactElement;
}

export interface CmsBlocksQuoteProps extends CmsBlockProps<
    'quote' | 'pullquote'
> {
    text: ReactElement;
    pullquote: boolean;
}

export interface CmsBlocksChildBlocksParamsType {
    blocks: unknown[];
    depth: number;
    renderers: typeof CMS_BLOCK_RENDERERS;
}

export interface CmsBlocksRenderBlockParamsType extends Pick<
    CmsBlocksChildBlocksParamsType,
    'depth' | 'renderers'
> {
    block: CmsBlockType;
}

export interface CmsBlocksListItemsParamsType {
    items: unknown[];
    depth: number;
    tag: 'ol' | 'ul';
    listStyleType?: string;
    start?: number;
}

export type CmsBlocksListProps = Pick<
    CmsBlocksListItemsParamsType,
    'tag' | 'listStyleType' | 'start'
> & { items: ReactNode[] };

export interface CmsBlocksTableRowsParamsType {
    rows?: string[][];
    alignments?: CmsBlockDataType<'table'>['columnAlignments'];
    heading?: boolean;
}

export interface CmsBlocksTableSectionsType {
    head?: string[][];
    body?: string[][];
    foot?: string[][];
}

export interface CmsBlocksTableProps extends CmsBlockProps<'table'> {
    sections: CmsBlocksTableSectionsType;
}

export interface CmsBlocksGalleryProps {
    images: CmsBlockDataType<'image'>[];
    caption?: string;
}

export type CmsBlocksLayoutStyleType = Omit<
    CmsBlockDataType<'group'>,
    'blocks'
>;

export interface CmsBlocksLayoutBlockProps<
    Kind extends 'group' | 'row' | 'stack' | 'mediaWithText' | 'cover'
> extends CmsBlockProps<Kind> {
    children: ReactNode[];
}

export interface CmsBlocksLayoutProps extends CmsBlocksLayoutBlockProps<
    'group' | 'row' | 'stack'
> {
    row: boolean;
}

export interface CmsBlocksColumnsProps extends CmsBlockProps<'columns'> {
    columns: { width?: number; children: ReactNode[] }[];
}

export interface CmsBlocksDetailsProps extends CmsBlockProps<'details'> {
    summary: ReactElement;
    children: ReactNode[];
}

export interface CmsBlocksProps {
    blocks: unknown[];
    className: string;
    scrollRegionLabel?: string;
}

export interface CmsBlocksRichTextProps {
    html: string;
}
