import { spawn } from 'node:child_process';
import { randomBytes } from 'node:crypto';
import { once } from 'node:events';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import { MongoClient } from 'mongodb';
import { MongoMemoryServer } from 'mongodb-memory-server-core';

import { E2E_DATABASE_NAME, E2E_TEAM_LOGO } from '@/test-config/e2e.constants';
import { seedTrybunaFixture } from '@/test-config/trybuna-fixture';

async function run() {
    const database = await MongoMemoryServer.create();
    const mongoUri = database.getUri(E2E_DATABASE_NAME);
    const logDirectory = await mkdtemp(join(tmpdir(), 'megaliga-e2e-'));

    try {
        const client = new MongoClient(mongoUri);
        try {
            await seedTrybunaFixture({
                database: client.db(),
                scenario: 'closed'
            });
        } finally {
            await client.close();
        }

        const playwright = spawn(
            process.execPath,
            [
                require.resolve('@playwright/test/cli'),
                'test',
                ...process.argv.slice(2)
            ],
            {
                env: {
                    ...process.env,
                    MEGALIGA_E2E_MONGODB_URI: mongoUri,
                    MEGALIGA_E2E_SERVER_LOG: join(logDirectory, 'server.log'),
                    MEGALIGA_E2E_TEAM_LOGO: E2E_TEAM_LOGO,
                    BLOB_STORE_ID: 'e2e',
                    MEGALIGA_E2E_CACHE_TOKEN: randomBytes(32).toString('hex')
                },
                stdio: 'inherit'
            }
        );
        const interrupt = () => playwright.kill('SIGINT');
        const terminate = () => playwright.kill('SIGTERM');
        process.once('SIGINT', interrupt);
        process.once('SIGTERM', terminate);

        try {
            const [exitCode] = await once(playwright, 'exit');
            process.exitCode = exitCode ?? 1;
        } finally {
            process.off('SIGINT', interrupt);
            process.off('SIGTERM', terminate);
        }
    } finally {
        await database.stop();
        await rm(logDirectory, { recursive: true, force: true });
    }
}

run().catch(error => {
    console.error(error);
    process.exitCode = 1;
});
