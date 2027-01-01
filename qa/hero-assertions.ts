import { expect, type Page } from '@playwright/test';

export async function assertLiveHeroFits(page: Page) {
    const image = page.locator('.hero-live-media img');
    await expect(image).toBeVisible();
    await image.evaluate((node: HTMLImageElement) => node.decode());
    const geometry = await image.evaluate(node => {
        const box = (element: Element) => { const r = element.getBoundingClientRect(); return { left: r.left, right: r.right, top: r.top, bottom: r.bottom, width: r.width, height: r.height }; };
        return {
            image: box(node), figure: box(node.closest('figure')!), hero: box(document.querySelector('.hero')!),
            caption: document.querySelector('.hero-art figcaption') ? box(document.querySelector('.hero-art figcaption')!) : null,
            copy: box(document.querySelector('.hero-copy')!),
            header: box(document.querySelector('.header')!), next: box(document.querySelector('.discovery')!),
            fit: getComputedStyle(node).objectFit, transform: getComputedStyle(node).transform,
        };
    });
    expect(geometry.fit).toBe('contain');
    expect(geometry.transform).toBe('none');
    expect(geometry.image.width).toBeGreaterThan(0);
    expect(geometry.image.height).toBeGreaterThan(0);
    expect(geometry.image.left).toBeGreaterThanOrEqual(geometry.figure.left);
    expect(geometry.image.right).toBeLessThanOrEqual(geometry.figure.right);
    expect(geometry.image.top).toBeGreaterThanOrEqual(geometry.hero.top);
    expect(geometry.image.top).toBeGreaterThanOrEqual(geometry.header.bottom);
    expect(geometry.image.bottom).toBeLessThanOrEqual(geometry.hero.bottom);
    if (geometry.caption) {
        expect(geometry.image.bottom + 10).toBeLessThanOrEqual(geometry.caption.top);
        expect(geometry.caption.bottom).toBeLessThanOrEqual(geometry.hero.bottom);
    }
    expect(geometry.hero.bottom).toBeLessThanOrEqual(geometry.next.top);
    expect(geometry.image.left >= geometry.copy.right || geometry.image.top >= geometry.copy.bottom || geometry.image.right <= geometry.copy.left).toBe(true);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
}
