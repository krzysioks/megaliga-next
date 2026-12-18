This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

## Unit tests

Run `npm test` with the test database credentials configured. Jest uses
Node's `--experimental-vm-modules` flag because the installed MongoDB driver
dynamically imports its runtime adapters. Without the flag, that import fails
inside Jest and MongoDB connections time out.

## Browser tests

```sh
npx playwright install chromium firefox webkit
npm run test:e2e
```

The runner starts a temporary local MongoDB instance, seeds Tribune fixtures and
builds the production app before starting Playwright. The first run downloads
the MongoDB binary. The runner supplies `MEGALIGA_E2E_MONGODB_URI` and a
random `MEGALIGA_E2E_CACHE_TOKEN` to enable the isolated database and cache hook.
The suite runs Chrome for Testing, Firefox and WebKit
(Safari engine coverage) at desktop and mobile widths. To run one browser and
viewport, use `npm run test:e2e -- --project=firefox-mobile`.

The Zasady suite uses its own rules fixtures and media. To run it across all
browser projects, use `npm run test:e2e -- tests-e2e/rules.spec.ts`.

Run `npm run test:e2e -- tests-e2e/standings.spec.ts tests-e2e/tribune.spec.ts`
to verify the standings and playoff bracket alongside the Trybuna draft table
and its keyboard scrolling. Tabela uses isolated standings and playoff fixtures
and expires cache tags through the authenticated test hook.

## CodeGraph

CodeGraph indexes the project for code navigation through Codex or the CLI. To set it up on another machine:

```sh
npm install -g @colbymchenry/codegraph
codegraph install --target codex --location local --init --yes
codegraph status
codegraph explore "PlayersModel"
```

Restart Codex or T3 Code after setup. Codex loads `.codex/config.toml` for trusted projects; its executable and project paths must match the local checkout. The generated database and runtime files stay local through `.codegraph/.gitignore`. Auto-sync runs while the MCP server is active.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
