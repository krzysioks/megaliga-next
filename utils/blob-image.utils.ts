import { z } from 'zod';

import {
    BLOB_IMAGE_PATH_PREFIX,
    MAX_IMAGE_URL_LENGTH
} from '@/utils/utils.constants';

export const blobImagePathSchema = z
    .string()
    .max(MAX_IMAGE_URL_LENGTH)
    .refine(path => {
        if (!path.startsWith(BLOB_IMAGE_PATH_PREFIX)) {
            return false;
        }

        return path
            .slice(BLOB_IMAGE_PATH_PREFIX.length)
            .split('/')
            .every(segment => {
                return (
                    /^[a-z0-9._~-]+$/i.test(segment) &&
                    segment !== '.' &&
                    segment !== '..'
                );
            });
    }, 'Expected an app-relative Blob image path');

export function toBlobImagePath(pathname: string): string {
    return blobImagePathSchema.parse(`${BLOB_IMAGE_PATH_PREFIX}${pathname}`);
}
