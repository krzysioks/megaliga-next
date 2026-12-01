import { toBlobImagePath } from '@/utils/blob-image.utils';

describe('toBlobImagePath', () => {
    test.each(['', '../logo.webp', '/logo.webp', 'cms/photo with spaces.jpg'])(
        'Should reject an invalid Blob pathname %j',
        pathname => {
            expect(() => toBlobImagePath(pathname)).toThrow(
                'Expected an app-relative Blob image path'
            );
        }
    );

    test('Should preserve the Blob folders in the app-relative path', () => {
        expect(toBlobImagePath('cms/rules/photo.jpg')).toBe(
            '/media/cms/rules/photo.jpg'
        );
    });
});
