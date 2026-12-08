import 'server-only';

import { revalidateTag } from 'next/cache';

import { CACHE_TAGS } from '@/services/cache/cache.constants';

export async function POST(request: Request) {
    const token = process.env.MEGALIGA_E2E_CACHE_TOKEN;
    if (!token || request.headers.get('authorization') !== `Bearer ${token}`) {
        return new Response(null, { status: 404 });
    }

    const tag = await request.text();
    if (!Object.values(CACHE_TAGS).some(knownTag => knownTag === tag)) {
        return new Response(null, { status: 400 });
    }

    revalidateTag(tag, { expire: 0 });
    return new Response(null, { status: 204 });
}
