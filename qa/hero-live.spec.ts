import { test, expect } from '@playwright/test';
import { assertLiveHeroFits } from './hero-assertions';

test.skip(process.env.QA_SHOPIFY_MODE !== '1', 'Explicitly opt-in read-only Shopify imagery checks.');
for (const width of [320, 375, 768, 1024, 1440, 1920]) {
    test(`real FEATURED hero fits at ${width}px without changing product selection`, async ({ page }) => {
        await page.setViewportSize({ width, height: 960 });
        await page.goto('/');
        await assertLiveHeroFits(page);
        const firstSealed = page.locator('#catalog .product-card').filter({ has: page.locator('.product-category', { hasText: 'Sealed Products' }) }).first();
        await expect(page.locator('.hero-art figcaption')).toHaveText(await firstSealed.locator('h3').innerText());
        const source = (value: string) => new URL(value, 'http://localhost').searchParams.get('url');
        expect(source((await page.locator('.hero-live-media img').getAttribute('src'))!)).toBe(source((await firstSealed.locator('img').getAttribute('src'))!));
        await page.locator('.hero').screenshot({ path: `qa/artifacts/pr8-hero-live-${width}.png` });
    });
}
