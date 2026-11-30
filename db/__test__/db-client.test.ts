import mongoose from 'mongoose';

import { DBClient } from '@/db/db-client';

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
