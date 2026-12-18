import 'server-only';

import ZasadyContent from '@/components/zasady-content/zasady-content';
import { getRulesCmsContent } from '@/services/rules';

export default async function ZasadyContentDataFetcher() {
    const content = await getRulesCmsContent();
    return <ZasadyContent content={content} />;
}
