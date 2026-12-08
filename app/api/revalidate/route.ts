import 'server-only';

import { timingSafeEqual } from 'node:crypto';

import { revalidateTag } from 'next/cache';

import { CACHE_TAGS } from '@/services/cache/cache.constants';

const isAuthorized = (authorization: string | null, token: string) => {
    const received = Buffer.from(authorization ?? '');
    const expected = Buffer.from(`Bearer ${token}`);
    return (
        received.length === expected.length &&
        timingSafeEqual(received, expected)
    );
};

// Maintenance entry point for data edited directly in MongoDB, which bypasses in-app invalidation.
export async function POST(request: Request) {
    const token = process.env.CACHE_REVALIDATE_TOKEN;
    if (!token) {
        return new Response(null, { status: 404 });
    }

    if (!isAuthorized(request.headers.get('authorization'), token)) {
        return new Response(null, { status: 401 });
    }

    const tag = (await request.text()).trim();
    if (!Object.values(CACHE_TAGS).some(knownTag => knownTag === tag)) {
        return new Response(null, { status: 400 });
    }

    revalidateTag(tag, { expire: 0 });
    return new Response(null, { status: 204 });
}
