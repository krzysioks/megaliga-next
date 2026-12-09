import 'server-only';

import type { CmsBlockProps } from '@/components/cms-blocks/cms-blocks.types';

export default function CmsBlocksPreformatted(
    props: CmsBlockProps<'preformatted'>
) {
    const { data } = props;
    return <pre className="whitespace-pre-wrap">{data.text}</pre>;
}
