import { defineConfig, devices } from '@playwright/test';

const testServerHost = '127.0.0.1';
const testServerPort = 3100;
const baseURL = `http://${testServerHost}:${testServerPort}`;

if (!process.env.MEGALIGA_E2E_CACHE_TOKEN) {
    throw new Error(
        'Use npm run test:e2e to start an isolated fixture database.'
    );
}

const desktopViewport = { width: 1440, height: 900 };
const mobileViewport = { width: 402, height: 874 };

export default defineConfig({
    testDir: './tests-e2e',
    forbidOnly: Boolean(process.env.CI),
    workers: 1,
    use: { baseURL, trace: 'retain-on-failure' },
    projects: [
        {
            name: 'chrome-desktop',
            use: {
                ...devices['Desktop Chrome'],
                channel: 'chromium',
                viewport: desktopViewport
            }
        },
        {
            name: 'chrome-mobile',
            use: {
                ...devices['Pixel 7'],
                channel: 'chromium',
                viewport: mobileViewport
            }
        },
        {
            name: 'firefox-desktop',
            use: { ...devices['Desktop Firefox'], viewport: desktopViewport }
        },
        {
            name: 'firefox-mobile',
            use: {
                ...devices['Desktop Firefox'],
                viewport: mobileViewport,
                hasTouch: true
            }
        },
        {
            name: 'webkit-desktop',
            use: { ...devices['Desktop Safari'], viewport: desktopViewport }
        },
        {
            name: 'webkit-mobile',
            use: { ...devices['iPhone 15'], viewport: mobileViewport }
        }
    ],
    webServer: {
        command: `npm run build && npm run start -- --hostname ${testServerHost} --port ${testServerPort} 2> "$MEGALIGA_E2E_SERVER_LOG"`,
        url: baseURL,
        timeout: 120_000
    }
});
