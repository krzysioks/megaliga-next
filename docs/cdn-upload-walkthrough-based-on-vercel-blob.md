# CDN Upload Walkthrough (Vercel Blob)

Here's the setup path for your project, using the client-upload approach (recommended since team logo files can be larger than the 4.5 MB server upload body limit).

## 4. Create the upload route (server-side authorization)

`app/api/logo/upload/route.ts`:

```ts
import { handleUpload, type HandleUploadBody } from '@vercel/blob/client';
import { NextResponse } from 'next/server';

export async function POST(request: Request): Promise<NextResponse> {
  const body = (await request.json()) as HandleUploadBody;

  try {
    const jsonResponse = await handleUpload({
      body,
      request,
      onBeforeGenerateToken: async pathname => {
        // TODO: verify the session/JWT before allowing upload
        return {
          allowedContentTypes: ['image/jpeg', 'image/png', 'image/webp'],
          addRandomSuffix: true
        };
      },
      onUploadCompleted: async ({ blob, tokenPayload }) => {
        // update UserModel.logoUrl here once auth is wired in
      }
    });

    return NextResponse.json(jsonResponse);
  } catch (error) {
    return NextResponse.json(
      { error: (error as Error).message },
      { status: 400 }
    );
  }
}
```

**Important**: `onBeforeGenerateToken` must verify the requesting user before returning a token, otherwise anyone can upload to your store.

## 5. Upload from the client

```tsx
'use client';

import { upload } from '@vercel/blob/client';

// Use a URL-safe pathname generated for this image.
const blob = await upload(pathname, file, {
  access: 'public',
  handleUploadUrl: '/api/logo/upload'
});
// Pass the Blob pathname to the server action that saves the image.
```

## 6. Serve images on the app's origin

Set `BLOB_STORE_ID` in the Next.js environment. The shared `/media/` rewrite
serves images from that public store, preserving the Blob pathname and any
folders. Use the same route for team logos, CMS images, and other public images.
Generate pathnames from IDs and a validated extension, such as
`cms/550e8400-e29b-41d4-a716-446655440000.jpg`. Keep the original filename
as display metadata when needed.

## 7. Persist the app-relative path

After upload succeeds, validate the Blob pathname and store the app-relative
path. For a team logo, pass the path to the model's `updateUser` method.

```ts
await user.updateUser({ logoUrl: toBlobImagePath(blob.pathname) });
```
