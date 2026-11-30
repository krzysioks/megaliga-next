import type { ConnectType } from '@/db/db.types';
/* eslint-disable no-var */
declare global {
    namespace globalThis {
        var MONGOOSE_CONNECTION_PROMISE: ConnectType | undefined;
    }
    namespace NodeJS {
        interface ProcessEnv {
            NODE_ENV: 'development' | 'production' | 'test';
            MONGODB_URI?: string;
            MONGODB_URI_TEST?: string;
            USER_DB?: string;
            PASSWORD_DB?: string;
            USER_DB_TEST?: string;
            PASSWORD_DB_TEST?: string;
            DB_NAME?: string;
            DB_NAME_TEST?: string;
        }
    }
}
