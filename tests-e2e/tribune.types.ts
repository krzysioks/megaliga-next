import type { CACHE_TAGS } from '@/services/cache/cache.constants';
import type { TribuneFixtureParamsType } from '@/test-config/tribune-fixture.types';
import type { APIRequestContext, Page } from '@playwright/test';

export interface ExpireTribuneCacheParamsType {
    request: APIRequestContext;
    tag: (typeof CACHE_TAGS)[keyof typeof CACHE_TAGS];
}

export interface SetUpTribuneParamsType extends TribuneFixtureParamsType {
    request: APIRequestContext;
}

export interface ExpectMegaligaChampionParamsType {
    page: Page;
    teamName: string;
}
