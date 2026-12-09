import mongoose from 'mongoose';

import { DBClient } from '@/db/db-client';
import MegaligaRulesCmsModel from '@/db/models/cms/megaliga-rules-cms';
import { getRulesCmsContent } from '@/services/zasady';

jest.mock('next/cache', () => ({ cacheLife: jest.fn(), cacheTag: jest.fn() }));

const rulesContent = {
    blocks: [
        {
            id: 'rules-heading',
            type: 'header',
            data: { text: 'Zasady Megaligi', level: 2 }
        },
        {
            id: 'rules-paragraph',
            type: 'paragraph',
            data: { text: 'Każda drużyna rozgrywa mecze w sezonie zasadniczym.' }
        }
    ]
};

beforeAll(async () => {
    await new DBClient().connect();
});

beforeEach(async () => {
    await MegaligaRulesCmsModel.deleteMany();
    jest.spyOn(console, 'error').mockImplementation(() => {});
});

afterEach(() => {
    jest.restoreAllMocks();
});

afterAll(async () => {
    await MegaligaRulesCmsModel.deleteMany();
    await mongoose.disconnect();
});

describe('getRulesCmsContent', () => {
    test('Should log a database connection failure and return null', async () => {
        const error = new Error('Temporary database connection failure');
        jest.spyOn(DBClient.prototype, 'connect').mockRejectedValueOnce(error);

        await expect(getRulesCmsContent()).resolves.toBeNull();
        expect(console.error).toHaveBeenCalledWith(
            'Error fetching Zasady content:',
            error
        );
    });

    test('Should log a rules read failure and return null', async () => {
        const error = new Error('Temporary rules read failure');
        jest.spyOn(MegaligaRulesCmsModel, 'getRulesCmsContent').mockRejectedValue(
            error
        );

        await expect(getRulesCmsContent()).resolves.toBeNull();
        expect(console.error).toHaveBeenCalledWith(
            'Error fetching Zasady content:',
            error
        );
    });

    test('Should return null without logging when no rules are saved', async () => {
        await expect(getRulesCmsContent()).resolves.toBeNull();
        expect(console.error).not.toHaveBeenCalled();
    });

    test('Should return the saved Editor.js blocks as plain data', async () => {
        await MegaligaRulesCmsModel.setRulesCmsContent(rulesContent);

        await expect(getRulesCmsContent()).resolves.toStrictEqual(rulesContent);
    });
});
