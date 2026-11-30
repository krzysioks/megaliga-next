import 'server-only';

import type { ConnectType } from '@/db/db.types';

import mongoose from 'mongoose';

export class DBClient {
    public connect(): ConnectType {
        if (globalThis.MONGOOSE_CONNECTION_PROMISE) {
            return globalThis.MONGOOSE_CONNECTION_PROMISE;
        }

        if (mongoose.connection.readyState === mongoose.STATES.connected) {
            return Promise.resolve(mongoose);
        }

        globalThis.MONGOOSE_CONNECTION_PROMISE = Promise.resolve()
            .then(() => mongoose.connect(this.getMongoUri()))
            .finally(() => {
                globalThis.MONGOOSE_CONNECTION_PROMISE = undefined;
            });

        return globalThis.MONGOOSE_CONNECTION_PROMISE;
    }

    private getMongoUri(): string {
        const isTestEnv = process.env.NODE_ENV === 'test';
        const username = isTestEnv
            ? process.env.USER_DB_TEST
            : process.env.USER_DB;
        const password = isTestEnv
            ? process.env.PASSWORD_DB_TEST
            : process.env.PASSWORD_DB;
        const dbName = isTestEnv
            ? process.env.DB_NAME_TEST
            : process.env.DB_NAME;

        if (!username || !password || !dbName) {
            throw new Error('Missing MongoDB configuration.');
        }

        return `mongodb+srv://${username}:${encodeURIComponent(password)}@kp-cluster.9wm4hdz.mongodb.net/${dbName}?appName=KP-cluster`;
    }
}
