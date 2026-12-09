import 'server-only';

import type { CmsBlockProps } from '@/components/cms-blocks/cms-blocks.types';

export default function CmsBlocksCode(props: CmsBlockProps<'code'>) {
    const { data } = props;
    return (
        <pre className="whitespace-pre-wrap rounded-md bg-black/30 p-3">
            <code>{data.code}</code>
        </pre>
    );
}
