import type {
    BrowserErrorsType,
    CacheExpirationParamsType
} from '@/tests-e2e/e2e-test.types';
import type { Page } from '@playwright/test';
import type { Db } from 'mongodb';

import { readFile } from 'node:fs/promises';

import { expect, test as base } from '@playwright/test';
import { MongoClient } from 'mongodb';

import {
    E2E_CACHE_ROUTE,
    E2E_DATABASE_NAME
} from '@/test-config/e2e.constants';

export const test = base.extend<
    { browserErrors: BrowserErrorsType; readServerLog: () => Promise<string> },
    { database: Db }
>({
    database: [
        async ({}, provide) => {
            const mongoUri = process.env.MEGALIGA_E2E_MONGODB_URI;
            if (!mongoUri) {
                throw new Error('Missing isolated MongoDB URI for Playwright.');
            }

            const client = new MongoClient(mongoUri);
            try {
                const database = client.db();
                if (database.databaseName !== E2E_DATABASE_NAME) {
                    throw new Error(
                        'Playwright requires the dedicated E2E database.'
                    );
                }
                await provide(database);
            } finally {
                await client.close();
            }
        },
        { scope: 'worker' }
    ],
    browserErrors: async ({ page }, provide) => {
        const errors: BrowserErrorsType = { page: [], console: [] };
        page.on('pageerror', error => errors.page.push(error.message));
        page.on('console', message => {
            if (message.type() === 'error') {
                errors.console.push(message.text());
            }
        });
        await provide(errors);
    },
    readServerLog: async ({}, provide) => {
        const path = process.env.MEGALIGA_E2E_SERVER_LOG;
        if (!path) {
            throw new Error('Missing E2E server log path.');
        }

        const offset = (await readFile(path)).length;
        await provide(async () =>
            (await readFile(path)).subarray(offset).toString('utf8')
        );
    }
});

export async function expireCache(params: CacheExpirationParamsType) {
    const token = process.env.MEGALIGA_E2E_CACHE_TOKEN;
    if (!token) {
        throw new Error('Missing E2E cache token.');
    }

    const response = await params.request.post(E2E_CACHE_ROUTE, {
        headers: { authorization: `Bearer ${token}` },
        data: params.tag
    });
    expect(response.status()).toBe(204);
}

export async function expectPageFits(page: Page) {
    const fits = await page.evaluate(() => {
        const root = document.documentElement;
        return root.scrollWidth === root.clientWidth;
    });
    expect(fits).toBe(true);
}
