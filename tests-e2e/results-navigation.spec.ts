import { expect, test } from '@playwright/test';

import {
    E2E_BREADCRUMB_NAME,
    E2E_HOME_TEAM,
    E2E_MAIN_SKELETON_SELECTOR
} from '@/test-config/e2e.constants';

const regularSeasonRound = '/wyniki/megaliga/kolejka/5';
const playoffRound = '/wyniki/playoffs/kolejka/4';
const firstMatchId = '7e5700000000000000000001';

test('Should open another round by hovering over Wyniki above the match rows', async ({
    hasTouch,
    page
}) => {
    test.skip(hasTouch, 'Desktop navigation only.');

    await page.goto(regularSeasonRound);
    const table = page.getByRole('table', { name: 'wyniki - 5 kolejka' });
    await expect(table.getByRole('link')).toHaveCount(6);

    const navigation = page.getByRole('navigation', { name: 'Menu główne' });
    const wyniki = navigation.getByRole('button', { name: 'Wyniki' });
    await expect(wyniki).toHaveAttribute('aria-expanded', 'false');
    await wyniki.hover();
    await expect(wyniki).toHaveAttribute('aria-expanded', 'true');
    await navigation
        .getByRole('link', { name: 'Kolejka 12', exact: true })
        .click();
    await expect(page).toHaveURL('/wyniki/megaliga/kolejka/12');
});

test('Should open a Megaliga match from the team cell and return to its round', async ({
    page
}) => {
    await page.goto(regularSeasonRound);
    const table = page.getByRole('table', { name: 'wyniki - 5 kolejka' });
    const match = table.getByRole('row').filter({ hasText: E2E_HOME_TEAM });
    const link = match.getByRole('link', {
        name: new RegExp(`${E2E_HOME_TEAM}.*Baltic Rockets`)
    });
    const matchPath = `${regularSeasonRound}/mecz/aurora-speedway-with-a-name-that-wraps-on-mobile-vs-baltic-rockets`;

    await expect(match.getByRole('link')).toHaveCount(1);
    await expect(link).toHaveAttribute('href', matchPath);
    const documentStart = await page.evaluate(() => performance.timeOrigin);
    await match.click({ position: { x: 12, y: 16 } });
    await expect(page).toHaveURL(matchPath);
    expect(await page.evaluate(() => performance.timeOrigin)).toBe(
        documentStart
    );
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(
        'wyniki - 5 kolejka'
    );

    const breadcrumbs = page.getByRole('navigation', {
        name: E2E_BREADCRUMB_NAME
    });
    await expect(breadcrumbs.locator('[aria-current="page"]')).toContainText(
        'mecz'
    );
    await breadcrumbs.getByRole('link', { name: 'wyniki - 5 kolejka' }).click();
    await expect(page).toHaveURL(regularSeasonRound);
    await expect(table).toBeVisible();
});

test('Should open an unpublished playoff match with the keyboard', async ({
    page
}) => {
    await page.goto(playoffRound);
    const table = page.getByRole('table', {
        name: 'wyniki - 4 kolejka playoff'
    });
    const link = table.getByRole('link', { name: /Copper Lions.*Dune Riders/ });
    await expect(table.getByRole('link')).toHaveCount(2);
    await expect(link).toHaveText('— : —');
    await link.focus();
    await page.keyboard.press('Enter');
    await expect(page).toHaveURL(
        `${playoffRound}/mecz/copper-lions-vs-dune-riders`
    );
    await expect(
        page
            .getByRole('navigation', { name: E2E_BREADCRUMB_NAME })
            .getByRole('link', { name: 'wyniki - 4 kolejka playoff' })
    ).toHaveAttribute('href', playoffRound);
});

test('Should open a scheduled match with missing details directly', async ({
    page
}) => {
    const response = await page.goto(
        `${regularSeasonRound}/mecz/${firstMatchId}`
    );
    expect(response?.status()).toBe(200);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(
        'wyniki - 5 kolejka'
    );
    await expect(page.getByRole('main').getByRole('table')).toHaveCount(0);
    await expect(page.locator(E2E_MAIN_SKELETON_SELECTOR)).toHaveCount(0);
});

test('Should reject a match URL with an invalid stage, round or ID', async ({
    page
}) => {
    for (const path of [
        `/wyniki/inne/kolejka/5/mecz/${firstMatchId}`,
        `/wyniki/playoffs/kolejka/5/mecz/${firstMatchId}`,
        `${regularSeasonRound}/mecz/invalid`,
        `${regularSeasonRound}/mecz/abcdefabcdefabcdefabcdef`
    ]) {
        await page.goto(path);
        await expect(page.getByRole('heading', { name: '404' })).toBeVisible();
    }
});

test('Should keep the Trybuna results as plain rows', async ({ page }) => {
    await page.goto('/trybuna');
    const match = page.getByRole('row').filter({ hasText: E2E_HOME_TEAM });
    await expect(match.getByText('0 : 0')).toBeVisible();
    await expect(match.getByRole('link')).toHaveCount(0);
});
