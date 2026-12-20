import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { mkdirSync } from "node:fs";

for (const width of [320, 375, 768, 1024, 1440, 1920]) {
  test(`homepage at ${width}px: preserved composition, images and accessibility`, async ({ page }) => {
    const errors: string[] = [];
    page.on("pageerror", error => errors.push(error.message));
    await page.setViewportSize({ width, height: 950 });
    const response = await page.goto("/");
    expect(response?.status()).toBe(200);
    expect(response?.headers()["x-robots-tag"]).toBe("noindex, nofollow");
    await page.evaluate(() => document.fonts.ready);
    await expect(page.locator("h1")).toHaveCount(1);
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", "noindex, nofollow");
    await expect(page.locator(".product-card")).toHaveCount(6);
    const columns = await page.locator(".product-grid").evaluate(node => getComputedStyle(node).gridTemplateColumns.split(" ").length);
    expect(columns).toBe(width >= 1024 ? 4 : width >= 768 ? 3 : width >= 375 ? 2 : 1);
    const contentWidth = await page.locator(".header-inner").evaluate(node => node.getBoundingClientRect().width);
    expect(contentWidth).toBe(width >= 1200 ? Math.min(1440, width - 64) : width >= 768 ? width - 48 : width - 32);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
    const brokenAnchors = await page.locator('a[href^="#"]').evaluateAll(links => links.map(link => link.getAttribute("href")!).filter(href => !document.getElementById(href.slice(1))));
    expect(brokenAnchors).toEqual([]);
    await page.locator("img").evaluateAll(images => images.forEach(img => img.setAttribute("loading", "eager")));
    for (const img of await page.locator("img").all()) {
      await expect.poll(() => img.evaluate((node: HTMLImageElement) => node.complete)).toBe(true);
      expect(await img.evaluate((node: HTMLImageElement) => node.naturalWidth)).toBeGreaterThan(0);
    }
    mkdirSync("qa/artifacts", { recursive: true });
    await page.screenshot({ path: `qa/artifacts/home-${width}.png`, fullPage: true });
    const audit = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"]).analyze();
    expect(audit.violations).toEqual([]);
    expect(errors).toEqual([]);
  });
}

test("homepage shopping paths, featured filters and seller information", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("link", { name: "Shop Cards", exact: true }).click();
  await expect(page).toHaveURL(/\/shop$/);
  await page.goto("/");
  await page.getByRole("link", { name: "Browse sample singles", exact: true }).click();
  await expect(page).toHaveURL(/\/collections\/singles$/);
  await page.goto("/");
  await page.getByRole("button", { name: "Graded slabs", exact: true }).click();
  await expect(page.locator(".product-card")).toHaveCount(2);
  await expect(page.locator(".product-card").first()).toContainText("Illustrative grade");
  await page.getByRole("button", { name: "All samples", exact: true }).click();
  await expect(page.locator(".product-card")).toHaveCount(6);
  await page.locator(".product-card").first().getByRole("link", { name: /^View product:/ }).click();
  await expect(page).toHaveURL(/\/shop\/sample-forest-box$/);
  await page.goto("/#sell");
  await page.locator("#sell").getByRole("link", { name: "Sell to Holo Market" }).click();
  await expect(page).toHaveURL(/\/sell$/);
  await expect(page.getByRole("link", { name: "Prepare a demo submission", exact: false }).first()).toBeVisible();
  for (const path of ["/docs/PROJECT.md", "/docs/references/grand-opening-flyer.webp", "/AGENTS.md", "/api/submit"]) expect((await page.request.get(path)).status()).toBe(404);
});

test.describe("Mobile touch and keyboard navigation", () => {
  test.use({ hasTouch: true, isMobile: true });
  test("menu contains focus, closes with Escape, follows links and respects reduced motion", async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/");
    const trigger = page.getByRole("button", { name: "Menu", exact: true });
    await trigger.focus(); await page.keyboard.press("Enter");
    const dialog = page.getByRole("dialog");
    await expect(dialog).toBeVisible();
    const nav = page.getByRole("navigation", { name: "Mobile navigation" });
    await expect(nav.getByRole("link").first()).toBeFocused();
    await page.keyboard.press("Shift+Tab"); await expect(dialog.getByRole("button", { name: "Close" })).toBeFocused();
    await page.keyboard.press("Shift+Tab"); await expect(nav.getByRole("link").last()).toBeFocused();
    expect((await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"]).analyze()).violations).toEqual([]);
    await page.screenshot({ path: "qa/artifacts/mobile-menu.png" });
    await page.keyboard.press("Escape"); await expect(dialog).not.toBeVisible(); await expect(trigger).toBeFocused();
    await trigger.tap(); await nav.getByRole("link", { name: "Sell your cards" }).tap();
    await expect(dialog).not.toBeVisible(); await expect(page).toHaveURL(/\/sell$/); await expect(page.locator("h1")).toContainText("Holo Market.");
    expect(await page.evaluate(() => getComputedStyle(document.documentElement).scrollBehavior)).toBe("auto");
    expect(await page.locator(".button").first().evaluate(node => getComputedStyle(node).transitionDuration)).toBe("0s");
    await trigger.tap(); await nav.getByRole("link", { name: "Shop", exact: true }).tap();
    await expect(page).toHaveURL(/\/shop$/); await expect(dialog).not.toBeVisible();
    const filters = page.locator(".filter-panel");
    await expect(filters).not.toHaveAttribute("open");
    await filters.locator("summary").focus(); await page.keyboard.press("Enter");
    await expect(filters).toHaveAttribute("open");
    expect((await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"]).analyze()).violations).toEqual([]);
    await page.screenshot({ path: "qa/artifacts/mobile-filters-375.png", fullPage: true });
    await page.getByRole("searchbox", { name: "Search products", exact: true }).fill("grove");
    await page.getByRole("button", { name: "Apply filters" }).tap();
    await expect(page.locator(".product-card")).toHaveCount(3);
  });
});
