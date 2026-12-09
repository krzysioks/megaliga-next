import type { NextConfig } from 'next';

import {
    BLOB_IMAGE_PATH_PREFIX,
    PUBLIC_BLOB_HOST_SUFFIX
} from '@/utils/utils.constants';

const nextConfig: NextConfig = {
    ...(process.env.MEGALIGA_E2E_CACHE_TOKEN && {
        distDir: '.next/e2e',
        pageExtensions: ['e2e.ts', 'tsx', 'ts', 'jsx', 'js']
    }),
    cacheComponents: true,
    partialPrefetching: false,
    cacheLife: {
        halfYear: {
            stale: 300,
            revalidate: 180 * 24 * 60 * 60,
            expire: 365 * 24 * 60 * 60
        },
        year: {
            stale: 300,
            revalidate: 365 * 24 * 60 * 60,
            expire: 366 * 24 * 60 * 60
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
            ...(process.env.MEGALIGA_E2E_CACHE_TOKEN &&
            process.env.MEGALIGA_E2E_TEAM_LOGO
                ? [
                      {
                          source: process.env.MEGALIGA_E2E_TEAM_LOGO,
                          destination: '/logo_v5_www_2.png'
                      }
                  ]
                : []),
            {
                source: `${BLOB_IMAGE_PATH_PREFIX}:pathname+`,
                destination: `https://${storeId.toLowerCase()}${PUBLIC_BLOB_HOST_SUFFIX}/:pathname+`
            }
        ];
    }
};

export default nextConfig;
