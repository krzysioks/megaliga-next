export async function runModelReadInIsolation(read: () => Promise<void>) {
    await jest.isolateModulesAsync(async () => {
        const { DBClient: IsolatedDBClient } = await import('@/db/db-client');
        const { default: isolatedMongoose } = await import('mongoose');
        await new IsolatedDBClient().connect();
        try {
            await read();
        } finally {
            await isolatedMongoose.disconnect();
        }
    });
}
