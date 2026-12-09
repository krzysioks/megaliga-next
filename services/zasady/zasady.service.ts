import 'server-only';

import type { RulesCmsContentReturnType } from '@/services/zasady/zasady.types';

import { cacheLife, cacheTag } from 'next/cache';

import { DBClient } from '@/db/db-client';
import MegaligaRulesCmsModel from '@/db/models/cms/megaliga-rules-cms';
import { CACHE_TAGS } from '@/services/cache/cache.constants';

const dbClient = new DBClient();

async function getCachedRulesCmsContent(): Promise<RulesCmsContentReturnType> {
    'use cache';

    cacheLife('year');
    cacheTag(CACHE_TAGS.publicData, CACHE_TAGS.rulesCms);
    await dbClient.connect();
    return MegaligaRulesCmsModel.getRulesCmsContent();
}

export async function getRulesCmsContent(): Promise<RulesCmsContentReturnType> {
    try {
        return await getCachedRulesCmsContent();
    } catch (error) {
        console.error('Error fetching Zasady content:', error);
        return null;
    }
}
