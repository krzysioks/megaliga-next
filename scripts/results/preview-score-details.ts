import { spawn } from 'node:child_process';
import { randomBytes } from 'node:crypto';
import { once } from 'node:events';

import { MongoClient } from 'mongodb';
import { MongoMemoryServer } from 'mongodb-memory-server-core';
import mongoose from 'mongoose';

import { E2E_DATABASE_NAME, E2E_TEAM_LOGO } from '@/test-config/e2e.constants';
import { seedScoreDetailsFixture } from '@/test-config/score-details-fixture';
import { seedTribuneFixture } from '@/test-config/tribune-fixture';

const previewPort = '3101';

async function run() {
    const database = await MongoMemoryServer.create();
    const mongoUri = database.getUri(E2E_DATABASE_NAME);

    try {
        const client = new MongoClient(mongoUri);
        try {
            await seedTribuneFixture({
                database: client.db(),
                scenario: 'closed'
            });
        } finally {
            await client.close();
        }

        await mongoose.connect(mongoUri);
        try {
            await seedScoreDetailsFixture();
        } finally {
            await mongoose.disconnect();
        }

        if (process.argv.includes('--seed-only')) {
            return;
        }

        const app = spawn(
            process.execPath,
            [
                require.resolve('next/dist/bin/next'),
                'dev',
                '--hostname',
                '127.0.0.1',
                '--port',
                previewPort
            ],
            {
                env: {
                    ...process.env,
                    MEGALIGA_E2E_CACHE_TOKEN: randomBytes(32).toString('hex'),
                    MEGALIGA_E2E_MONGODB_URI: mongoUri,
                    MEGALIGA_E2E_TEAM_LOGO: E2E_TEAM_LOGO,
                    BLOB_STORE_ID: 'e2e'
                },
                stdio: 'inherit'
            }
        );
        const interrupt = () => app.kill('SIGINT');
        const terminate = () => app.kill('SIGTERM');
        process.once('SIGINT', interrupt);
        process.once('SIGTERM', terminate);
        try {
            const [exitCode] = await once(app, 'exit');
            process.exitCode = exitCode ?? 0;
        } finally {
            process.off('SIGINT', interrupt);
            process.off('SIGTERM', terminate);
        }
    } finally {
        await database.stop();
    }
}

run().catch(error => {
    console.error(error);
    process.exitCode = 1;
});
