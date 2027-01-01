import { test, expect } from '@playwright/test';
import { assertLiveHeroFits } from './hero-assertions';

test.skip(process.env.QA_SHOPIFY_MODE !== '1', 'Explicitly opt-in read-only Shopify imagery checks.');
for (const width of [320, 375, 768, 1024, 1440, 1920]) {
    test(`Shopify hero or local fallback fits at ${width}px`, async ({ page }) => {
        await page.setViewportSize({ width, height: 960 });
        await page.goto('/');
        await assertLiveHeroFits(page);
        const src = (await page.locator('.hero-live-media img').getAttribute('src'))!;
        const image = new URL(src, page.url());
        expect(image.pathname === '/catalog/forest-box.svg' || image.searchParams.get('url')?.startsWith('https://cdn.shopify.com/')).toBe(true);
        await page.locator('.hero').screenshot({ path: `qa/artifacts/home-hero-live-${width}.png` });
    });
}
