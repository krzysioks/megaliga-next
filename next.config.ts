import type { NextConfig } from 'next';

import {
    BLOB_IMAGE_PATH_PREFIX,
    PUBLIC_BLOB_HOST_SUFFIX
} from '@/utils/utils.constants';

const nextConfig: NextConfig = {
    cacheComponents: true,
    partialPrefetching: false,
    cacheLife: {
        halfYear: {
            stale: 300,
            revalidate: 180 * 24 * 60 * 60,
            expire: 365 * 24 * 60 * 60
        }
    },
    async rewrites() {
        const storeId = process.env.BLOB_STORE_ID?.replace(/^store_/, '');
        if (!storeId) {
            throw new Error('BLOB_STORE_ID is required to serve /media/ images');
        }
        if (!/^[a-z0-9]+$/i.test(storeId)) {
            throw new Error('BLOB_STORE_ID must identify a public Blob store');
        }

        return [
            {
                source: `${BLOB_IMAGE_PATH_PREFIX}:pathname+`,
                destination: `https://${storeId.toLowerCase()}${PUBLIC_BLOB_HOST_SUFFIX}/:pathname+`
            }
        ];
    }
};

export default nextConfig;
