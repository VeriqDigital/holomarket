import { test, expect, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { readFileSync } from 'node:fs';

test.skip(process.env.QA_SHOPIFY_FIXTURES !== '1', 'Isolated synthetic Shopify server required; never run writes against Shopify.');
const title = 'Synthetic single with a longer collectible product name';
test.beforeEach(async ({ page }) => {
    // Original local illustration stands in for the synthetic CDN URL only.
    await page.route('**/_next/image?*', route => new URL(route.request().url()).searchParams.get('url')?.includes('/synthetic-qa.png')
        ? route.fulfill({ contentType: 'image/svg+xml', body: readFileSync('public/catalog/orbit-single.svg') }) : route.continue());
});
async function add(page: Page, handle: string, quantity = 1) {
    await page.goto(`/products/${handle}`);
    await expect(page.getByRole('button', { name: 'Add to Cart', exact: true })).toBeEnabled();
    await page.getByRole('spinbutton').fill(String(quantity));
    await page.getByRole('button', { name: 'Add to Cart', exact: true }).click();
    await expect(page.getByRole('status')).toContainText('in your cart');
}

for (const width of [320, 375, 768, 1024, 1440, 1920]) {
    test(`Shopify cart thumbnails, hierarchy, stock and accessibility at ${width}px`, async ({ page, context }) => {
        test.setTimeout(60_000);
        await page.setViewportSize({ width, height: 960 });
        await add(page, 'qa-single', 2);
        await expect(page.getByRole('spinbutton')).toHaveAttribute('max', '2');
        await expect(page.locator('.purchase-panel')).toContainText('4 in stock · 2 in your cart');
        await add(page, 'qa-default');
        await page.goto('/cart');
        await expect(page.locator('.cart-line')).toHaveCount(2);
        await expect(page.locator('.subtotal')).toContainText('$49.00');
        await expect(page.locator('.cart-line').first()).toContainText('4 in stock');
        const rows = page.locator('.cart-line');
        for (const row of await rows.all()) {
            const img = row.locator('img');
            await expect.poll(() => img.evaluate((node: HTMLImageElement) => node.naturalWidth)).toBeGreaterThan(0);
            expect((await row.getByRole('spinbutton').boundingBox())!.width).toBeLessThanOrEqual(90);
            const heading = await row.getByRole('heading').boundingBox();
            const rowBox = await row.boundingBox();
            expect(heading!.width).toBeGreaterThan(rowBox!.width * 0.45);
        }
        await expect(rows.first().getByRole('spinbutton', { name: `Quantity for ${title}` })).toHaveAttribute('max', '4');
        expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
        expect((await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']).analyze()).violations).toEqual([]);
        await expect(page.getByRole('button', { name: 'Continue to Shopify checkout' })).toHaveCount(0);
        expect(await page.evaluate(() => localStorage.getItem('holo-market-demo-cart-v1'))).toBeNull();
        const cookie = (await context.cookies()).find(c => c.name === 'holo-market-shopify-cart-v1');
        expect(cookie?.httpOnly).toBe(true);
        expect(cookie?.sameSite).toBe('Lax');
        await page.screenshot({ path: `qa/artifacts/shopify-cart-ux-${width}.png`, fullPage: true });
    });
}

test('single variants keep visible attributes; multiple variants reset quantity and retain deep links', async ({ page }) => {
    await page.goto('/products/qa-single');
    await expect(page.getByLabel('Choose variant')).toHaveCount(0);
    await expect(page.locator('.product-attributes').first()).toContainText('Holofoil');
    await expect(page.locator('.product-attributes').first()).toContainText('Near Mint');
    await expect(page.getByRole('spinbutton')).toHaveAttribute('max', '4');
    await page.goto('/products/qa-default');
    await expect(page.getByLabel('Choose variant')).toHaveCount(0);
    await expect(page.locator('.detail-copy')).not.toContainText('Default Title');
    await page.goto('/products/qa-multiple');
    await page.getByRole('spinbutton').fill('5');
    await page.getByLabel('Choose variant').selectOption('gid://shopify/ProductVariant/106');
    await expect(page).toHaveURL(/variant=106/);
    await expect(page.getByRole('spinbutton')).toHaveValue('1');
    await expect(page.getByRole('spinbutton')).toHaveAttribute('max', '1');
    await expect(page.locator('.detail-price')).toHaveText('$6.00');
    await page.reload();
    await expect(page.locator('.product-attributes').first()).toContainText('Damaged');
    await page.getByLabel('Choose variant').selectOption('gid://shopify/ProductVariant/107');
    await expect(page.getByRole('button', { name: 'Unavailable', exact: true })).toBeDisabled();
    await page.goto('/products/qa-single?variant=999');
    await expect(page.locator('.detail-copy').getByRole('alert')).toContainText('Variant not found');
    await expect(page.getByRole('button', { name: 'Add to Cart', exact: true })).toHaveCount(0);
    await page.getByRole('link', { name: 'View available options' }).click();
    await expect(page.locator('.detail-price')).toHaveText('$12.00');
    await page.screenshot({ path: 'qa/artifacts/shopify-product-ux-1280.png', fullPage: true });
});

test('known stock caps quantities; explicit excess requests reconcile Shopify warnings, totals and remaining stock', async ({ page }) => {
    await add(page, 'qa-single', 2);
    await expect(page.getByRole('spinbutton')).toHaveAttribute('max', '2');
    await page.getByRole('button', { name: 'Request more', exact: true }).click();
    await page.getByRole('spinbutton').fill('8');
    await page.getByRole('button', { name: 'Add to Cart', exact: true }).click();
    await expect(page.getByRole('status')).toContainText('requested 10 total; 4 in your cart');
    await expect(page.getByRole('status')).toContainText('Shopify reports insufficient stock');
    await page.goto('/cart');
    const row = page.locator('.cart-line');
    await expect(row.getByRole('spinbutton')).toHaveValue('4');
    await expect(row.getByRole('spinbutton')).toHaveAttribute('max', '4');
    await expect(page.locator('.subtotal')).toContainText('$48.00');
    await row.getByRole('spinbutton').fill('3');
    await row.getByRole('button', { name: /^Update / }).click();
    await expect(page.getByRole('status')).toContainText('3 in your cart');
    await expect(page.locator('.subtotal')).toContainText('$36.00');
    await row.getByRole('button', { name: 'Request more', exact: true }).click();
    await row.getByRole('spinbutton').fill('8');
    await row.getByRole('button', { name: /^Update / }).click();
    await expect(page.getByRole('status')).toContainText('requested 8 total; 4 in your cart');
    await expect(row.getByRole('spinbutton')).toHaveValue('4');
    await page.reload();
    await expect(row.getByRole('spinbutton')).toHaveValue('4');
    await row.getByRole('button', { name: /^Remove / }).click();
    await expect(page.getByRole('heading', { name: 'Your cart is waiting.' })).toBeVisible();
});

test('unknown counts and overselling remain purchasable; missing thumbnails have a fallback', async ({ page }) => {
    await add(page, 'qa-unknown', 8);
    await expect(page.locator('.purchase-panel')).toContainText('Stock quantity not provided');
    await expect(page.getByRole('spinbutton')).toHaveAttribute('max', '99');
    await add(page, 'qa-oversell', 8);
    await expect(page.locator('.purchase-panel')).toContainText('Available to order · Currently out of stock · 0 in stock');
    await expect(page.getByRole('spinbutton')).toHaveAttribute('max', '99');
    await page.goto('/products/qa-positive-oversell');
    await expect(page.getByRole('spinbutton')).toHaveAttribute('max', '2');
    await page.getByRole('button', { name: 'Request more', exact: true }).click();
    await page.getByRole('spinbutton').fill('6');
    await page.getByRole('button', { name: 'Add to Cart', exact: true }).click();
    await expect(page.getByRole('status')).toContainText('6 in your cart');
    await expect(page.getByRole('status')).not.toContainText('insufficient stock');
    await add(page, 'qa-no-image');
    await page.goto('/cart');
    await expect(page.locator('.cart-line')).toHaveCount(4);
    await expect(page.getByText('Image unavailable', { exact: true })).toBeVisible();
    const oversellRow = page.locator('.cart-line').filter({ hasText: 'Synthetic positive stock with overselling' });
    await expect(oversellRow.getByRole('spinbutton')).toHaveValue('6');
    await expect(oversellRow.getByRole('spinbutton')).toHaveAttribute('max', '99');
    await expect(oversellRow.getByRole('button', { name: 'Use stock limit', exact: true })).toHaveAttribute('aria-pressed', 'true');
    await expect(page.getByRole('button', { name: 'Continue to Shopify checkout' })).toHaveCount(0);
});
