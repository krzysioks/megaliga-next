import { revalidateTag } from 'next/cache';

import { POST } from '@/app/api/revalidate/route';
import { CACHE_TAGS } from '@/services/cache/cache.constants';

jest.mock('next/cache', () => ({ revalidateTag: jest.fn() }));

const TOKEN = 'test-revalidate-token';

const createRequest = (authorization: string, tag: string) =>
    new Request('http://localhost/api/revalidate', {
        method: 'POST',
        headers: { authorization },
        body: tag
    });

describe('POST', () => {
    const revalidate = jest.mocked(revalidateTag);

    beforeEach(() => {
        jest.replaceProperty(process, 'env', {
            ...process.env,
            CACHE_REVALIDATE_TOKEN: TOKEN
        });
    });

    afterEach(() => {
        jest.restoreAllMocks();
        revalidate.mockReset();
    });

    test('Should hide the route when no token is configured', async () => {
        delete process.env.CACHE_REVALIDATE_TOKEN;
        const response = await POST(
            createRequest(`Bearer ${TOKEN}`, CACHE_TAGS.publicData)
        );

        expect(response.status).toBe(404);
        expect(revalidate).not.toHaveBeenCalled();
    });

    test.each(['', 'Bearer wrong-token', TOKEN])(
        'Should reject the authorization header %p',
        async authorization => {
            const response = await POST(
                createRequest(authorization, CACHE_TAGS.publicData)
            );

            expect(response.status).toBe(401);
            expect(revalidate).not.toHaveBeenCalled();
        }
    );

    test('Should reject a tag that is not a cache tag', async () => {
        const response = await POST(
            createRequest(`Bearer ${TOKEN}`, 'unknown-tag')
        );

        expect(response.status).toBe(400);
        expect(revalidate).not.toHaveBeenCalled();
    });

    test('Should expire the requested tag immediately', async () => {
        const response = await POST(
            createRequest(`Bearer ${TOKEN}`, CACHE_TAGS.publicData)
        );

        expect(response.status).toBe(204);
        expect(revalidate).toHaveBeenCalledWith(CACHE_TAGS.publicData, {
            expire: 0
        });
    });
});
