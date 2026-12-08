import type { CACHE_TAGS } from '@/services/cache/cache.constants';
import type { TrybunaFixtureParamsType } from '@/test-config/trybuna-fixture.types';
import type { APIRequestContext, Page } from '@playwright/test';

export interface ExpireTrybunaCacheParamsType {
    request: APIRequestContext;
    tag: (typeof CACHE_TAGS)[keyof typeof CACHE_TAGS];
}

export interface SetUpTrybunaParamsType extends TrybunaFixtureParamsType {
    request: APIRequestContext;
}

export interface ExpectMegaligaChampionParamsType {
    page: Page;
    teamName: string;
}
