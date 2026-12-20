import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { mkdirSync } from "node:fs";

for (const width of [320, 375, 768, 1024, 1440, 1920]) {
  test(`homepage at ${width}px: layout, links, imagery and accessibility`, async ({ page }) => {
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
    const images = page.locator("img");
    for (const img of await images.all()) {
      await expect.poll(() => img.evaluate((node: HTMLImageElement) => node.complete)).toBe(true);
      expect(await img.evaluate((node: HTMLImageElement) => node.naturalWidth)).toBeGreaterThan(0);
    }
    await page.evaluate(() => window.scrollTo({ top: 0, left: 0, behavior: "instant" }));
    mkdirSync("qa/artifacts", { recursive: true });
    await page.screenshot({ path: `qa/artifacts/home-${width}.png`, fullPage: true });
    const audit = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"]).analyze();
    expect(audit.violations).toEqual([]);
    expect(errors).toEqual([]);
  });
}

test("catalog categories, sample states, seller info and local links work", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("link", { name: "Shop Cards", exact: true }).click();
  await expect(page).toHaveURL(/#catalog$/);
  await page.getByRole("button", { name: "Browse sample singles", exact: true }).click();
  await expect(page.locator(".product-card")).toHaveCount(2);
  await expect(page.getByRole("status")).toHaveText("2 sample items");
  await expect(page.getByRole("button", { name: "Singles", exact: true })).toHaveAttribute("aria-pressed", "true");
  await page.getByRole("button", { name: "Graded slabs", exact: true }).click();
  await expect(page.locator(".product-card")).toHaveCount(2);
  await expect(page.locator(".product-card").first()).toContainText("Illustrative grade");
  await page.getByRole("button", { name: "Sealed products", exact: true }).click();
  await expect(page.locator(".product-card")).toHaveCount(2);
  await page.getByRole("button", { name: "All samples", exact: true }).click();
  await expect(page.locator(".product-card")).toHaveCount(6);
  const sample = page.locator(".product-card").first();
  await sample.locator("summary").click();
  await expect(sample.locator("details")).toHaveAttribute("open", "");
  await expect(sample.locator("details")).toContainText("Purchasing is unavailable in this preview");
  await page.getByRole("button", { name: "Singles", exact: true }).click();
  await page.getByRole("button", { name: "View all samples", exact: true }).click();
  await expect(page.locator(".product-card")).toHaveCount(6);
  await page.locator("#sell summary").click();
  await expect(page.locator("#sell details")).toHaveAttribute("open", "");
  await expect(page.locator("#sell details")).toContainText("Submissions and offers are not available yet");
  expect(await page.locator("form, input, textarea").count()).toBe(0);
  for (const path of ["/docs/PROJECT.md", "/docs/references/grand-opening-flyer.webp", "/AGENTS.md", "/shop", "/api/submit"]) {
    expect((await page.request.get(path)).status()).toBe(404);
  }
});

test.describe("Mobile touch and keyboard navigation", () => {
test.use({ hasTouch: true, isMobile: true });
test("mobile menu supports focus containment, Escape, links and reduced motion", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  const trigger = page.getByRole("button", { name: "Menu", exact: true });
  await trigger.focus();
  await page.keyboard.press("Enter");
  const dialog = page.getByRole("dialog");
  await expect(dialog).toBeVisible();
  const mobileNav = page.getByRole("navigation", { name: "Mobile navigation" });
  await expect(mobileNav.getByRole("link").first()).toBeFocused();
  await page.keyboard.press("Shift+Tab");
  await expect(dialog.getByRole("button", { name: "Close" })).toBeFocused();
  await page.keyboard.press("Shift+Tab");
  await expect(mobileNav.getByRole("link").last()).toBeFocused();
  const audit = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"]).analyze();
  expect(audit.violations).toEqual([]);
  await page.screenshot({ path: "qa/artifacts/mobile-menu.png" });
  await page.keyboard.press("Escape");
  await expect(dialog).not.toBeVisible();
  await expect(trigger).toBeFocused();
  await trigger.tap();
  await mobileNav.getByRole("link", { name: "Sell your cards" }).tap();
  await expect(dialog).not.toBeVisible();
  await expect(page).toHaveURL(/#sell$/);
  await expect(page.locator("#sell")).toBeFocused();
  expect(await page.evaluate(() => getComputedStyle(document.documentElement).scrollBehavior)).toBe("auto");
  expect(await page.locator(".button").first().evaluate(node => getComputedStyle(node).transitionDuration)).toBe("0s");
});
});
