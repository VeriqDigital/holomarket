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

test('known stock caps additions and cart updates without an override', async ({ page }) => {
    await add(page, 'qa-single', 2);
    await expect(page.getByRole('spinbutton')).toHaveAttribute('max', '2');
    await expect(page.getByRole('button', { name: /Request more|Use stock limit/ })).toHaveCount(0);
    await page.getByRole('spinbutton').fill('3');
    await expect(page.getByRole('spinbutton')).toHaveValue('2');
    await page.getByRole('button', { name: 'Add to Cart', exact: true }).click();
    await expect(page.getByRole('status')).toContainText('4 in your cart');
    await expect(page.getByRole('button', { name: 'Stock limit reached', exact: true })).toBeDisabled();
    await page.goto('/cart');
    const row = page.locator('.cart-line');
    await expect(row.getByRole('spinbutton')).toHaveValue('4');
    await expect(row.getByRole('spinbutton')).toHaveAttribute('max', '4');
    await expect(page.locator('.subtotal')).toContainText('$48.00');
    await expect(page.getByRole('button', { name: /Request more|Use stock limit/ })).toHaveCount(0);
    await row.getByRole('spinbutton').fill('5');
    await expect(row.getByRole('button', { name: /^Update / })).toBeDisabled();
    await row.getByRole('spinbutton').fill('3');
    await row.getByRole('button', { name: /^Update / }).click();
    await expect(page.getByRole('status')).toContainText('3 in your cart');
    await expect(page.locator('.subtotal')).toContainText('$36.00');
    await page.reload();
    await expect(row.getByRole('spinbutton')).toHaveValue('3');
    await row.getByRole('button', { name: /^Remove / }).click();
    await expect(page.getByRole('heading', { name: 'Your cart is waiting.' })).toBeVisible();
});

test('Shopify still adjusts stale stock requests authoritatively', async ({ page }) => {
    await add(page, 'qa-stale-stock', 4);
    await expect(page.getByRole('status')).toContainText('requested 4 total; 2 in your cart');
    await expect(page.getByRole('status')).toContainText('Shopify reports insufficient stock');
    await expect(page.getByRole('button', { name: 'Stock limit reached', exact: true })).toBeDisabled();
    await page.goto('/cart');
    await expect(page.getByRole('spinbutton')).toHaveValue('2');
    await expect(page.getByRole('spinbutton')).toHaveAttribute('max', '2');
    await expect(page.locator('.subtotal')).toContainText('$24.00');
});

test('unknown counts stay unknown; known zero stock cannot be backordered; thumbnails retain fallbacks', async ({ page }) => {
    await add(page, 'qa-unknown', 8);
    await expect(page.locator('.purchase-panel')).toContainText('Stock quantity not provided');
    await expect(page.getByRole('spinbutton')).toHaveAttribute('max', '99');
    for (const handle of ['qa-oversell', 'qa-zero-stock']) {
        await page.goto(`/products/${handle}`);
        await expect(page.locator('.purchase-panel')).toContainText('Currently out of stock · 0 in stock');
        await expect(page.getByRole('spinbutton')).toBeDisabled();
        await expect(page.getByRole('button', { name: 'Out of stock', exact: true })).toBeDisabled();
        await expect(page.getByRole('button', { name: /Request more|Use stock limit/ })).toHaveCount(0);
    }
    await add(page, 'qa-no-image');
    await page.goto('/cart');
    await expect(page.locator('.cart-line')).toHaveCount(2);
    await expect(page.getByText('Image unavailable', { exact: true })).toBeVisible();
    const unknownRow = page.locator('.cart-line').filter({ hasText: 'Synthetic unknown inventory' });
    await expect(unknownRow.getByRole('spinbutton')).toHaveValue('8');
    await expect(unknownRow.getByRole('spinbutton')).toHaveAttribute('max', '99');
    await expect(unknownRow).toContainText('Stock quantity not provided');
    await expect(page.getByRole('button', { name: 'Continue to Shopify checkout' })).toHaveCount(0);
});

async function holdCartAction(page: Page) {
    let release!: () => void;
    let started!: () => void;
    const gate = new Promise<void>(resolve => { release = resolve; });
    const blocked = new Promise<void>(resolve => { started = resolve; });
    await page.route('**/cart', async route => {
        if (!route.request().headers()['next-action']) return route.continue();
        started();
        await gate;
        await route.continue();
    });
    return { blocked, release };
}

async function watchForEmptyFlash(page: Page) {
    await page.addInitScript(() => {
        const qaWindow = window as Window & { cartEmptyFlashed?: boolean };
        qaWindow.cartEmptyFlashed = false;
        const observe = () => {
            if (document.querySelector('.empty-state')) qaWindow.cartEmptyFlashed = true;
        };
        new MutationObserver(observe).observe(document, { childList: true, subtree: true, characterData: true });
        observe();
    });
}

for (const width of [375, 768, 1440]) {
    test(`delayed initial retrieval shows a stable skeleton and never flashes empty at ${width}px`, async ({ page }) => {
        await page.setViewportSize({ width, height: 960 });
        await add(page, 'qa-single', 2);
        await page.goto('/cart');
        await expect(page.locator('.subtotal')).toContainText('$24.00');
        const loadedColumns = await page.locator('.cart-layout').evaluate(node => getComputedStyle(node).gridTemplateColumns);
        await watchForEmptyFlash(page);
        const held = await holdCartAction(page);
        try {
            await page.reload();
            await held.blocked;
            await expect(page.getByRole('status')).toHaveText('Loading cart…');
            await expect(page.getByRole('region', { name: 'Cart contents' })).toHaveAttribute('aria-busy', 'true');
            await expect(page.locator('.cart-skeleton')).toBeVisible();
            await expect(page.locator('.empty-state')).toHaveCount(0);
            const skeletonBox = (await page.locator('.cart-skeleton').boundingBox())!;
            expect(skeletonBox.height).toBeGreaterThan(350);
            expect(await page.locator('.cart-layout').evaluate(node => getComputedStyle(node).gridTemplateColumns)).toBe(loadedColumns);
            expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
            expect((await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa']).analyze()).violations).toEqual([]);
            await page.screenshot({ path: `qa/artifacts/shopify-cart-loading-${width}.png`, fullPage: true });
            expect(await page.evaluate(() => (window as Window & { cartEmptyFlashed?: boolean }).cartEmptyFlashed)).toBe(false);
        } finally { held.release(); }
        await expect(page.locator('.subtotal')).toContainText('$24.00');
        await expect(page.locator('.cart-skeleton')).toHaveCount(0);
        expect(await page.evaluate(() => (window as Window & { cartEmptyFlashed?: boolean }).cartEmptyFlashed)).toBe(false);
    });
}

test('a genuinely empty cart appears only after successful retrieval', async ({ page }) => {
    const held = await holdCartAction(page);
    try {
        await page.goto('/cart');
        await held.blocked;
        await expect(page.locator('.cart-skeleton')).toBeVisible();
        await expect(page.getByRole('heading', { name: 'Your cart is waiting.' })).toHaveCount(0);
    } finally { held.release(); }
    await expect(page.getByRole('heading', { name: 'Your cart is waiting.' })).toBeVisible();
    await expect(page.getByRole('region', { name: 'Cart contents' })).toHaveAttribute('aria-busy', 'false');
});

test('initial retrieval errors show recovery rather than an empty cart and retry can restore existing contents', async ({ page }) => {
    await add(page, 'qa-read-error', 2);
    await watchForEmptyFlash(page);
    await page.goto('/cart');
    await expect(page.getByRole('heading', { name: 'Your cart could not be loaded.' })).toBeVisible();
    await expect(page.locator('.shopify-cart-content .empty-state')).toHaveCount(0);
    await expect(page.getByRole('region', { name: 'Cart contents' })).toHaveAttribute('aria-busy', 'false');
    await expect(page.locator('main').getByRole('alert')).toContainText('could not be updated');
    await page.getByRole('button', { name: 'Refresh cart', exact: true }).click();
    await expect(page.locator('.subtotal')).toContainText('$24.00');
    expect(await page.evaluate(() => (window as Window & { cartEmptyFlashed?: boolean }).cartEmptyFlashed)).toBe(false);
});

test('later refreshes and mutations keep existing rows and totals, including after a failed update', async ({ page }) => {
    await add(page, 'qa-single', 2);
    await page.goto('/cart');
    await expect(page.locator('.subtotal')).toContainText('$24.00');
    const held = await holdCartAction(page);
    try {
        await page.getByRole('button', { name: 'Refresh cart', exact: true }).click();
        await held.blocked;
        await expect(page.locator('.cart-line h2')).toHaveText(title);
        await expect(page.locator('.subtotal')).toContainText('$24.00');
        await expect(page.locator('.cart-skeleton')).toHaveCount(0);
        await expect(page.getByRole('spinbutton')).toBeDisabled();
    } finally { held.release(); }
    await expect(page.getByRole('spinbutton')).toBeEnabled();
    await page.unroute('**/cart');
    await page.getByRole('spinbutton').fill('3');
    const mutation = await holdCartAction(page);
    try {
        await page.getByRole('button', { name: /^Update / }).click();
        await mutation.blocked;
        await expect(page.locator('.subtotal')).toContainText('$24.00');
        await expect(page.locator('.cart-line h2')).toHaveText(title);
        await expect(page.locator('.empty-state, .cart-skeleton')).toHaveCount(0);
    } finally { mutation.release(); }
    await expect(page.locator('.subtotal')).toContainText('$36.00');
    await page.unroute('**/cart');
    await page.route('**/cart', route => route.request().headers()['next-action'] ? route.abort('failed') : route.continue());
    await page.getByRole('spinbutton').fill('4');
    await page.getByRole('button', { name: /^Update / }).click();
    await expect(page.locator('main').getByRole('alert')).toContainText('Showing your last loaded cart');
    await expect(page.locator('.subtotal')).toContainText('$36.00');
    await expect(page.locator('.cart-line h2')).toHaveText(title);
    await expect(page.locator('.empty-state, .cart-skeleton')).toHaveCount(0);
    await page.getByRole('button', { name: 'Refresh cart', exact: true }).click();
    await expect(page.locator('main').getByRole('alert')).toContainText('Showing your last loaded cart');
    await expect(page.locator('.subtotal')).toContainText('$36.00');
    await expect(page.locator('.cart-line h2')).toHaveText(title);
});
