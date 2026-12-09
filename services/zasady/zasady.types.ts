import type MegaligaRulesCmsModel from '@/db/models/cms/megaliga-rules-cms';

export type RulesCmsContentReturnType = Awaited<
    ReturnType<typeof MegaligaRulesCmsModel.getRulesCmsContent>
>;
