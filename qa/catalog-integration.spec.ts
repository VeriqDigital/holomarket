import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { readFileSync } from 'node:fs';
test.skip(process.env.QA_SHOPIFY_FIXTURES !== '1', 'Isolated synthetic catalog only.');
test.beforeEach(async ({ page }) => {
    await page.route('**/_next/image?*', route => route.request().url().includes('synthetic-qa')
        ? route.fulfill({ contentType: 'image/svg+xml', body: readFileSync('public/catalog/orbit-single.svg') }) : route.continue());
});
for (const width of [320, 375, 768, 1024, 1440, 1920]) {
    test(`catalog alignment, accessible filters and responsive layout at ${width}px`, async ({ page }) => {
        await page.setViewportSize({ width, height: 960 });
        await page.goto('/shop?set=Later+Set&sort=name-desc');
        await expect(page.getByRole('status')).toContainText('1–24 of 30 products');
        await expect(page.locator('.product-card')).toHaveCount(24);
        await expect(page.locator('.product-card').first()).toContainText('Sold out');
        await expect(page.locator('.product-grid')).toContainText('with a very long descriptive collectible title');
        const cards = await page.locator('.live-product-card').evaluateAll(nodes => nodes.map(node => {
            const r = node.getBoundingClientRect(), purchase = node.querySelector('.card-purchase')!.getBoundingClientRect();
            return { top: r.top, bottom: r.bottom, price: purchase.top };
        }));
        for (const card of cards) {
            const row = cards.filter(c => Math.abs(c.top - card.top) < 2);
            expect(Math.max(...row.map(c => c.bottom)) - Math.min(...row.map(c => c.bottom))).toBeLessThan(2);
            expect(Math.max(...row.map(c => c.price)) - Math.min(...row.map(c => c.price))).toBeLessThan(2);
        }
        expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
        await page.screenshot({ path: `qa/artifacts/milestone-5-catalog-${width}.png`, fullPage: true });
        if (width < 768) await page.locator('.filter-panel summary').click();
        await page.getByRole('combobox', { name: 'Set', exact: true }).fill('Early');
        await expect(page.getByRole('option', { name: 'Early Set', exact: true })).toBeVisible();
        await page.screenshot({ path: `qa/artifacts/milestone-5-filters-${width}.png` });
        expect((await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa']).analyze()).violations).toEqual([]);
    });
}
test('combined filters, pagination, individual removal and browser history preserve URL state', async ({ page }) => {
    await page.goto('/shop');
    const set = page.getByRole('combobox', { name: 'Set', exact: true });
    await set.fill('Later');
    await page.getByRole('option', { name: 'Later Set', exact: true }).click();
    const condition = page.getByRole('combobox', { name: 'Condition', exact: true });
    await condition.fill('Near');
    await page.getByRole('option', { name: 'Near Mint', exact: true }).click();
    await page.getByLabel('In stock only').check();
    await page.getByLabel('Sort by').selectOption('price-desc');
    await page.getByRole('button', { name: 'Apply filters' }).click();
    await expect(page.getByRole('status')).toContainText('1–24 of 29 products');
    await expect(page.locator('.product-card').first()).toContainText('Synthetic catalog 053');
    await page.getByRole('link', { name: 'Next page' }).click();
    await expect(page.getByRole('status')).toContainText('25–29 of 29 products');
    await expect(page).toHaveURL(/after=/);
    await page.getByRole('link', { name: 'Previous page' }).click();
    await expect(page.getByRole('status')).toContainText('1–24 of 29 products');
    await page.goBack();
    await expect(page.getByRole('status')).toContainText('25–29 of 29 products');
    await page.goForward();
    await page.reload();
    await expect(set).toHaveValue('Later Set');
    await page.getByRole('link', { name: 'Remove Set filter', exact: true }).click();
    await expect(page).not.toHaveURL(/[?&]set=/);
    await expect(page).not.toHaveURL(/after=/);
    await expect(condition).toHaveValue('Near Mint');
    await page.getByRole('link', { name: 'Clear all', exact: true }).click();
    await expect(page).toHaveURL('/shop');
});
test('keyboard combobox, empty results, invalid cursor, API errors and missing images recover', async ({ page }) => {
    await page.goto('/shop');
    const set = page.getByRole('combobox', { name: 'Set', exact: true });
    await set.fill('Later');
    await set.press('ArrowDown'); await set.press('Enter');
    await expect(set).toHaveValue('Later Set');
    await expect(set).toBeFocused();
    await page.getByRole('button', { name: 'Apply filters' }).click();
    await expect(page.getByRole('status')).toContainText('30 products');
    await page.goto('/shop?set=Later+Set&after=invalid');
    await expect(page.getByRole('heading', { name: 'This selection has changed.' })).toBeVisible();
    await page.getByRole('link', { name: 'Return to first page' }).click();
    await expect(page.getByRole('status')).toContainText('30 products');
    await page.goto('/shop?q=absent-fixture');
    await expect(page.getByRole('heading', { name: 'No products available.' })).toBeVisible();
    await page.goto('/shop?q=fixture-error');
    await expect(page.getByRole('heading', { name: 'Catalog temporarily unavailable.' })).toBeVisible();
    await page.goto('/shop?q=Synthetic+missing+image');
    await expect(page.getByRole('img', { name: 'Product image unavailable' })).toHaveCount(0); // Media link is decorative.
    await expect(page.locator('.live-image-placeholder')).toBeVisible();
    await page.goto('/shop?q=Synthetic+unknown+inventory');
    await expect(page.locator('.live-product-card:visible')).toHaveCount(1);
    await expect(page.locator('.live-product-card:visible')).toContainText('Stock quantity not provided');
});
test('catalog loading is announced while an upstream search is pending', async ({ page }) => {
    await page.goto('/shop?q=loading-fixture', { waitUntil: 'commit' });
    await expect(page.getByRole('status').filter({ hasText: 'Loading products' })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'No products available.' })).toBeVisible();
    await expect(page.getByText('Loading products…')).toHaveCount(0);
});
