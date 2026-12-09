import 'server-only';

import type { CmsBlockProps } from '@/components/cms-blocks/cms-blocks.types';

import { CMS_LOCALE } from '@/components/cms-blocks/cms-blocks.constants';

export default function CmsBlocksFile(props: CmsBlockProps<'attaches'>) {
    const { data } = props;
    const { file, title } = data;
    const size =
        file.size === undefined
            ? undefined
            : file.size.toLocaleString(CMS_LOCALE);
    const metadata = [file.extension?.toUpperCase(), size && `${size} B`]
        .filter(Boolean)
        .join(' · ');
    return (
        <p>
            <a
                className="underline underline-offset-4"
                download={file.name ?? true}
                href={file.url}
            >
                {title ?? file.name ?? 'Pobierz plik'}
            </a>
            {metadata && <small className="ml-2">({metadata})</small>}
        </p>
    );
}
