export const MAX_BLOCK_DEPTH = 20;

export const CMS_COLOR =
    /^(?:#[\da-f]{3,8}|[a-z]+|(?:rgb|hsl)a?\([\d.,%+\-/\s]+\))$/i;

export const CMS_LENGTH = /^(?:0|\d+(?:\.\d+)?(?:px|rem|em|ch|%))$/;

export const CMS_ANCHOR = /^[\p{L}\p{N}_-]+$/u;

export const DEFAULT_COVER_OPACITY = 0.7;
export const CMS_LOCALE = 'pl';
export const CMS_TABLE_LABEL = 'Tabela zasad';
export const DEFAULT_IMAGE_DIMENSIONS = { width: 768, height: 432 };
export const PANEL_IMAGE_SIZES = '(min-width: 1152px) 1056px, 100vw';

export const EMBED_PLAYER_PATHS = new Map([
    ['https://www.youtube.com', /^\/embed\/[\w-]+$/],
    ['https://www.youtube-nocookie.com', /^\/embed\/[\w-]+$/],
    ['https://player.vimeo.com', /^\/video\/\d+$/]
]);

export const HEADING_TAGS = ['h2', 'h2', 'h3', 'h4', 'h5', 'h6'] as const;
export const HEADING_SIZES = [
    'text-2xl',
    'text-2xl',
    'text-xl',
    'text-lg',
    'text-base',
    'text-base'
];

export const LIST_STYLES = {
    numeric: 'decimal',
    'lower-roman': 'lower-roman',
    'upper-roman': 'upper-roman',
    'lower-alpha': 'lower-alpha',
    'upper-alpha': 'upper-alpha'
};

export const IMAGE_ALIGNMENT = {
    left: 'mr-auto',
    center: 'mx-auto',
    right: 'ml-auto'
};
export const BUTTON_ALIGNMENT = {
    left: 'text-left',
    center: 'text-center',
    right: 'text-right'
};
export const ROW_ALIGNMENT = {
    left: 'lg:justify-start',
    center: 'lg:justify-center',
    right: 'lg:justify-end'
};

export const INLINE_STYLES = new Map([
    ['color', CMS_COLOR],
    ['background-color', CMS_COLOR],
    ['font-size', CMS_LENGTH]
]);

export const INLINE_FORMATTING = {
    allowedTags: [
        'a',
        'b',
        'br',
        'code',
        'del',
        'em',
        'i',
        'mark',
        's',
        'span',
        'strike',
        'strong',
        'sub',
        'sup',
        'u'
    ],
    allowedAttributes: {
        '*': ['style'],
        a: ['href', 'id', 'title']
    },
    allowedSchemes: ['http', 'https', 'mailto', 'tel'],
    allowProtocolRelative: false,
    parseStyleAttributes: false
};
