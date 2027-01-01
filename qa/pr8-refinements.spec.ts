import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { readFileSync } from 'node:fs';
import { assertLiveHeroFits } from './hero-assertions';

test.skip(process.env.QA_SHOPIFY_FIXTURES !== '1', 'Synthetic Shopify fixtures only.');
test.beforeEach(async ({ page }) => {
    await page.route('**/_next/image?*', route => route.request().url().includes('synthetic-')
        ? route.fulfill({ contentType: 'image/svg+xml', body: readFileSync('public/catalog/orbit-single.svg') }) : route.continue());
});

test('Shopify default sort describes catalog order, preserves legacy URLs and keeps search relevance', async ({ page }) => {
    const sort = page.locator('.filter-form:visible').getByLabel('Sort by');
    await page.goto('/shop');
    await expect(sort).toHaveValue('featured');
    await expect(sort.locator('option:checked')).toHaveText('Catalog order');
    await expect(page.getByRole('option', { name: 'Featured', exact: true })).toHaveCount(0);
    await expect(page.locator('.product-card:visible')).toHaveCount(24);
    const original = await page.locator('.product-card:visible h3').allTextContents();
    await page.goto('/shop?sort=featured');
    await expect(page.locator('.product-card:visible')).toHaveCount(24);
    expect(await page.locator('.product-card:visible h3').allTextContents()).toEqual(original);
    await page.goto('/collections/singles');
    await expect(sort.locator('option:checked')).toHaveText('Catalog order');
    await page.goto('/shop?q=Synthetic');
    await expect(sort.locator('option:checked')).toHaveText('Relevance');
});

test('all three comboboxes commit keyboard choices and exact Tab matches with canonical values', async ({ page }) => {
    await page.goto('/shop');
    for (const [label, query, choice] of [['Game', 'Synthetic', 'Synthetic Game'], ['Set', 'Later', 'Later Set'], ['Condition', 'Near', 'Near Mint']]) {
        const input = page.getByRole('combobox', { name: label, exact: true });
        await input.fill(query);
        await expect(page.locator(`.filter-form:visible input[type=hidden][name=${label.toLowerCase()}]`)).toHaveValue('');
        await expect(input).toHaveAccessibleDescription(/Search text only/);
        await input.press('ArrowDown');
        const active = await input.getAttribute('aria-activedescendant');
        expect(active).toBeTruthy();
        await expect(page.locator(`[id="${active}"]`)).toHaveText(choice);
        await input.press('Enter');
        await expect(input).toHaveValue(choice);
        await expect(input).toHaveAttribute('aria-expanded', 'false');
        await expect(input).toBeFocused();
    }
    const set = page.getByRole('combobox', { name: 'Set', exact: true });
    await set.fill('early set'); await set.press('Tab');
    await expect(set).toHaveValue('Early Set');
    const condition = page.getByRole('combobox', { name: 'Condition', exact: true });
    await condition.fill(''); await condition.press('Tab');
    await expect(page.locator('.filter-form:visible input[type=hidden][name=condition]')).toHaveValue('');
    await condition.fill('near mint'); await condition.press('Enter');
    await expect(condition).toHaveValue('Near Mint');
    await page.getByRole('button', { name: 'Apply filters' }).click();
    await expect(page).toHaveURL(/game=Synthetic\+Game/);
    await expect(page).toHaveURL(/set=Early\+Set/);
    await expect(page).toHaveURL(/condition=Near\+Mint/);
});

test('partial or unmatched drafts cannot silently replace selected filters on Tab, blur or Enter', async ({ page }) => {
    await page.goto('/shop?set=Later+Set&game=Synthetic+Game&condition=Near+Mint');
    for (const [label, selected] of [['Game', 'Synthetic Game'], ['Set', 'Later Set'], ['Condition', 'Near Mint']]) {
        const input = page.getByRole('combobox', { name: label, exact: true });
        await input.fill('unmatched-input');
        await expect(input).toHaveAttribute('aria-invalid', 'true');
        await expect(input).toHaveAccessibleDescription(/No matching/);
        await input.press('Enter');
        await expect(page).not.toHaveURL(/unmatched/);
        await expect(input).toHaveValue('unmatched-input');
        await expect(input).toHaveAccessibleDescription(/Choose an available option/);
        await input.press('Tab');
        await expect(input).toHaveValue(selected);
        await expect(input).toHaveAccessibleDescription(/was not selected/);
        await expect(input).not.toHaveAttribute('aria-invalid', 'true');
    }
    const set = page.getByRole('combobox', { name: 'Set', exact: true });
    await set.fill('Early');
    await page.getByRole('button', { name: 'Apply filters' }).click();
    await expect(page).toHaveURL(/set=Later\+Set/);
    await expect(set).toHaveValue('Later Set');
    await expect(page.getByRole('link', { name: 'Remove Set filter', exact: true })).toContainText('Later Set');
});

test('Escape cancels drafts, arrows support both directions, Tab commits highlighted choices and empty clears', async ({ page }) => {
    await page.goto('/shop?set=Later+Set');
    const set = page.getByRole('combobox', { name: 'Set', exact: true });
    await set.fill('Early'); await set.press('ArrowDown'); await set.press('Escape');
    await expect(set).toHaveValue('Later Set');
    await expect(set).toHaveAttribute('aria-expanded', 'false');
    await expect(set).toBeFocused();
    await set.fill('Set'); await set.press('ArrowUp');
    await set.press('ArrowUp'); await set.press('ArrowDown'); await set.press('Tab');
    await expect(set).toHaveValue('Later Set');
    await set.fill('Early'); await set.press('ArrowDown'); await set.press('Tab');
    await expect(set).toHaveValue('Early Set');
    await set.fill(''); await set.press('Tab');
    await expect(page.locator('.filter-form:visible input[type=hidden][name=set]')).toHaveValue('');
    await page.getByRole('button', { name: 'Apply filters' }).click();
    await expect(page.getByRole('link', { name: 'Remove Set filter', exact: true })).toHaveCount(0);
    expect((await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa']).analyze()).violations).toEqual([]);
});

for (const width of [320, 375, 768, 1024, 1440, 1920]) {
    for (const [shape, w, h] of [['landscape', 1200, 800], ['portrait', 600, 1200]] as const) {
        test(`complete ${shape} hero photography at ${width}px`, async ({ page }) => {
            await page.setViewportSize({ width, height: 960 });
            await page.route('**/_next/image?*', route => route.request().url().includes('synthetic-home-hero')
                ? route.fulfill({ contentType: 'image/svg+xml', body: `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><rect x="5" y="5" width="${w - 10}" height="${h - 10}" fill="#f3f7f1" stroke="#309173" stroke-width="10"/><text x="50%" y="50%" text-anchor="middle" font-size="40" fill="#101813">Synthetic ${shape} product</text></svg>` }) : route.fallback());
            await page.goto('/');
            await assertLiveHeroFits(page);
            await expect(page.locator('.hero-art figcaption')).toHaveText('Synthetic collection display');
            await expect(page.locator('#catalog .product-card')).toHaveCount(2);
            await expect(page.locator('#catalog .product-card').first()).toContainText('Synthetic single');
            await page.locator('.hero').screenshot({ path: `qa/artifacts/pr8-hero-${shape}-${width}.png` });
        });
    }
}
