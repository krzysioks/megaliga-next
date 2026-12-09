import 'server-only';

import type { CmsBlockProps } from '@/components/cms-blocks/cms-blocks.types';

export default function CmsBlocksSpacer(props: CmsBlockProps<'spacer'>) {
    const { data } = props;
    return <div aria-hidden="true" style={{ height: data.height }} />;
}
