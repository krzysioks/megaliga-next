import mongoose from 'mongoose';

import { DBClient } from '@/db/db-client';
import { MONGODB_ATLAS_HOST } from '@/db/db.constants';

jest.mock('mongoose', () => ({
    connect: jest.fn(),
    connection: { readyState: 0 },
    STATES: { connected: 1 }
}));

describe('connect', () => {
    const connect = jest.mocked(mongoose.connect);

    beforeEach(() => {
        jest.replaceProperty(process, 'env', {
            ...process.env,
            NODE_ENV: 'test',
            MONGODB_URI_TEST: '',
            MEGALIGA_E2E_CACHE_TOKEN: '',
            MEGALIGA_E2E_MONGODB_URI: '',
            USER_DB_TEST: 'test-user',
            PASSWORD_DB_TEST: 'test-password',
            DB_NAME_TEST: 'test-db'
        });
    });

    afterEach(() => {
        jest.restoreAllMocks();
        connect.mockReset();
    });

    test('Should reject missing configuration before connecting', async () => {
        delete process.env.DB_NAME_TEST;
        await expect(new DBClient().connect()).rejects.toThrow(
            'Missing MongoDB configuration.'
        );
        expect(connect).not.toHaveBeenCalled();
    });

    test('Should share a connection failure and retry on the next call', async () => {
        const error = new Error('MongoDB unavailable');
        connect.mockRejectedValueOnce(error).mockResolvedValueOnce(mongoose);

        const first = new DBClient().connect();
        const second = new DBClient().connect();

        expect(second).toBe(first);
        await expect(first).rejects.toBe(error);
        await expect(second).rejects.toBe(error);
        expect(connect).toHaveBeenCalledTimes(1);

        await expect(new DBClient().connect()).resolves.toBe(mongoose);
        expect(connect).toHaveBeenCalledTimes(2);
    });

    test('Should connect with the explicit test URI when configured', async () => {
        const testUri = 'mongodb://127.0.0.1:27017/test-db';
        process.env.MONGODB_URI_TEST = testUri;
        delete process.env.DB_NAME_TEST;
        connect.mockResolvedValueOnce(mongoose);

        await expect(new DBClient().connect()).resolves.toBe(mongoose);
        expect(connect).toHaveBeenCalledWith(testUri);
    });

    test('Should use production credentials even when a generic URI is set', async () => {
        jest.replaceProperty(process, 'env', {
            ...process.env,
            NODE_ENV: 'production',
            MONGODB_URI: 'mongodb://stale-host/old-db',
            MEGALIGA_E2E_MONGODB_URI: 'mongodb://fixture-host/e2e',
            USER_DB: 'production-user',
            PASSWORD_DB: 'production-password',
            DB_NAME: 'production-db'
        });
        connect.mockResolvedValueOnce(mongoose);

        await expect(new DBClient().connect()).resolves.toBe(mongoose);
        expect(connect).toHaveBeenCalledWith(
            `mongodb+srv://production-user:production-password@${MONGODB_ATLAS_HOST}/production-db?appName=KP-cluster`
        );
    });

    test('Should use the isolated URI in an explicitly enabled E2E production process', async () => {
        const fixtureUri = 'mongodb://127.0.0.1:27017/megaliga_e2e';
        jest.replaceProperty(process, 'env', {
            ...process.env,
            NODE_ENV: 'production',
            MEGALIGA_E2E_CACHE_TOKEN: 'test-token',
            MEGALIGA_E2E_MONGODB_URI: fixtureUri
        });
        connect.mockResolvedValueOnce(mongoose);

        await expect(new DBClient().connect()).resolves.toBe(mongoose);
        expect(connect).toHaveBeenCalledWith(fixtureUri);
    });

    test('Should share one connection attempt and reuse the open connection', async () => {
        connect.mockImplementation(async () => {
            jest.replaceProperty(
                mongoose.connection,
                'readyState',
                mongoose.STATES.connected
            );
            return mongoose;
        });

        const first = new DBClient().connect();
        const second = new DBClient().connect();

        expect(second).toBe(first);
        await expect(first).resolves.toBe(mongoose);
        await expect(second).resolves.toBe(mongoose);
        await expect(new DBClient().connect()).resolves.toBe(mongoose);
        expect(connect).toHaveBeenCalledTimes(1);
    });
});
