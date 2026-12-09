import type { CACHE_TAGS } from '@/services/cache/cache.constants';
import type { APIRequestContext } from '@playwright/test';

export interface BrowserErrorsType {
    page: string[];
    console: string[];
}

export interface CacheExpirationParamsType {
    request: APIRequestContext;
    tag: (typeof CACHE_TAGS)[keyof typeof CACHE_TAGS];
}
