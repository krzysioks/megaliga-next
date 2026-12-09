import 'server-only';

import type { CmsBlockProps } from '@/components/cms-blocks/cms-blocks.types';

import Link from 'next/link';

import { BUTTON_ALIGNMENT } from '@/components/cms-blocks/cms-blocks.constants';
import { Button } from '@/components/ui/button';

export default function CmsBlocksButton(props: CmsBlockProps<'button'>) {
    const { data } = props;
    const Destination = data.url.startsWith('/') ? Link : 'a';
    return (
        <div className={BUTTON_ALIGNMENT[data.alignment ?? 'left']}>
            <Button
                asChild
                className="h-auto max-w-full whitespace-normal text-center"
            >
                <Destination href={data.url}>{data.text}</Destination>
            </Button>
        </div>
    );
}
