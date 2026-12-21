import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { mkdirSync } from "node:fs";
import { products } from "../src/lib/catalog/mock";
import { CART_KEY } from "../src/lib/cart/model";

const routes = [
  ["shop", "/shop"], ["sealed", "/collections/sealed"], ["singles", "/collections/singles"], ["graded", "/collections/graded"],
  ["product", "/shop/sample-forest-box"], ["single", "/shop/sample-orbit-single"], ["slab", "/shop/sample-lunar-slab"], ["cart", "/cart"],
] as const;
for (const width of [320, 375, 768, 1024, 1440, 1920]) {
  test(`storefront at ${width}px: routes, overflow, assets, preview protection and axe`, async ({ page }) => {
    test.setTimeout(180_000);
    const errors: string[] = [];
    page.on("pageerror", error => errors.push(error.message));
    await page.setViewportSize({ width, height: 950 });
    await page.addInitScript(({ key }) => localStorage.setItem(key, JSON.stringify({ version: 1, lines: [{ id: "demo-forest-box", quantity: 2 }, { id: "demo-orbit-single", quantity: 1 }] })), { key: CART_KEY });
    for (const [name, path] of routes) {
      const response = await page.goto(path);
      expect(response?.status()).toBe(200);
      expect(response?.headers()["x-robots-tag"]).toBe("noindex, nofollow");
      await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", "noindex, nofollow");
      await expect(page).toHaveTitle(/Holo Market Demo/);
      await expect(page.locator('meta[name="description"]')).toHaveAttribute("content", /.+/);
      await expect(page.locator('script[type="application/ld+json"]')).toHaveCount(0);
      await expect(page.locator("h1")).toHaveCount(1);
      await page.evaluate(() => document.fonts.ready);
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), `${name} overflow at ${width}`).toBe(true);
      await page.locator("img").evaluateAll(images => images.forEach(img => img.setAttribute("loading", "eager")));
      for (const img of await page.locator("img").all()) {
        await expect.poll(() => img.evaluate((node: HTMLImageElement) => node.complete && node.naturalWidth > 0)).toBe(true);
      }
      if (name === "cart") await expect(page.locator(".cart-line")).toHaveCount(2);
      mkdirSync("qa/artifacts", { recursive: true });
      await page.screenshot({ path: `qa/artifacts/${name}-${width}.png`, fullPage: true });
      const audit = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"]).analyze();
      expect(audit.violations, `${name} accessibility at ${width}`).toEqual([]);
    }
    expect(errors).toEqual([]);
  });
}

test("URL filters, sorting, search, clear, empty states and browser history", async ({ page }) => {
  await page.goto("/shop?game=pokemon");
  await expect(page.locator(".product-card")).toHaveCount(21);
  await page.getByRole("searchbox", { name: "Search products", exact: true }).fill("grove");
  await page.getByRole("button", { name: "Apply filters" }).click();
  await expect(page).toHaveURL(/q=grove/); await expect(page.locator(".product-card")).toHaveCount(3);
  await page.getByRole("combobox", { name: "Category", exact: true }).selectOption("singles");
  await page.getByRole("button", { name: "Apply filters" }).click();
  await expect(page.locator(".product-card")).toHaveCount(1); await expect(page.getByRole("combobox", { name: "Condition", exact: true })).toBeVisible();
  await page.getByRole("searchbox", { name: "Search products", exact: true }).fill("");
  await page.getByRole("combobox", { name: "Game", exact: true }).selectOption("pokemon");
  await page.getByLabel("Min", { exact: true }).fill("5"); await page.getByLabel("Max", { exact: true }).fill("30");
  await page.getByLabel("Available samples only").check();
  await page.getByRole("combobox", { name: "Sort by", exact: true }).selectOption("price-desc");
  await page.getByRole("button", { name: "Apply filters" }).click();
  await expect(page.locator(".product-card")).toHaveCount(3);
  const prices = await page.locator(".product-price").allTextContents(); expect(prices).toEqual(["$27.99", "$18.00", "$9.50"]);
  await page.reload(); await expect(page.getByLabel("Max", { exact: true })).toHaveValue("30");
  await page.getByRole("link", { name: "Clear all filters", exact: true }).click();
  await expect(page).toHaveURL(/\/shop$/); await expect(page.locator(".product-card")).toHaveCount(24);
  await page.goBack(); await expect(page.locator(".product-card")).toHaveCount(3);
  await page.goForward(); await expect(page.locator(".product-card")).toHaveCount(24);
  await page.goto("/shop?q=not-a-real-sample"); await expect(page.getByRole("heading", { name: "No samples found." })).toBeVisible(); await page.screenshot({ path: "qa/artifacts/shop-empty-1280.png", fullPage: true });
  await page.goto("/collections/graded?company=BGS&grade=10"); await expect(page.locator(".product-card")).toHaveCount(3); await expect(page.getByRole("combobox", { name: "Condition", exact: true })).toHaveCount(0);
  await page.goto("/collections/sealed?category=singles&condition=Near+mint"); await expect(page.locator(".product-card")).toHaveCount(8); await expect(page.getByRole("combobox", { name: "Condition", exact: true })).toHaveCount(0); await expect(page.getByRole("combobox", { name: "Illustrative grade", exact: true })).toHaveCount(0);
  await page.getByRole("search").getByLabel("Search the store").fill("002/200"); await page.getByRole("button", { name: "Search products", exact: true }).click();
  await expect(page.locator(".product-card")).toHaveCount(1); await expect(page.locator(".product-card")).toContainText("Single card · Sample A");
});

test("all product routes resolve and unknown product/collection paths are 404", async ({ page }) => {
  for (const product of products) expect((await page.request.get(`/shop/${product.handle}`)).status()).toBe(200);
  for (const path of ["/shop/missing", "/collections/missing", "/collections/toString"]) {
    const response = await page.goto(path); expect(response?.status()).toBe(404); await expect(page.getByRole("heading", { name: "This page is out of the collection." })).toBeVisible();
  }
});

test("cart adds, persists across navigation/refresh, calculates, updates and removes", async ({ page }) => {
  await page.goto("/shop/sample-forest-box");
  await page.getByLabel("Quantity", { exact: true }).fill("6"); await page.getByRole("button", { name: "Add to Cart", exact: true }).click();
  await expect(page.getByRole("status")).toContainText("Choose a quantity between 1 and 5");
  await expect(page.getByRole("link", { name: "Cart, 0 items", exact: true })).toBeVisible();
  await page.getByLabel("Quantity", { exact: true }).fill("2"); await page.getByRole("button", { name: "Add to Cart", exact: true }).click();
  await expect(page.getByRole("status")).toContainText("Added 2"); await expect(page.getByRole("link", { name: "Cart, 2 items", exact: true })).toBeVisible();
  await page.getByRole("link", { name: "View demo cart" }).click();
  await expect(page.locator(".subtotal")).toContainText("$250.00");
  await page.reload(); await expect(page.locator(".cart-line")).toHaveCount(1);
  await page.getByLabel("Quantity for", { exact: false }).selectOption("5"); await expect(page.locator(".subtotal")).toContainText("$625.00");
  await page.goto("/shop/sample-forest-box"); await expect(page.getByRole("button", { name: "Stock limit reached" })).toBeDisabled();
  await page.goto("/shop/sample-orbit-single"); await expect(page.getByLabel("Quantity", { exact: true })).toHaveCount(0);
  await page.getByRole("button", { name: "Add to Cart", exact: true }).click(); await expect(page.getByRole("button", { name: "Stock limit reached" })).toBeDisabled();
  await page.getByRole("link", { name: "View demo cart" }).click(); await expect(page.locator(".subtotal")).toContainText("$643.00");
  await expect(page.locator(".cart-summary")).toContainText("6 items"); await expect(page.locator(".cart-summary")).toContainText("Checkout is not yet available");
  await page.getByRole("button", { name: "Remove Sealed booster box · Sample", exact: true }).click(); await expect(page.locator(".subtotal")).toContainText("$18.00");
  await page.getByRole("button", { name: "Remove Single card · Sample A", exact: true }).click(); await expect(page.getByRole("heading", { name: "Your cart is waiting." })).toBeVisible();
  await page.reload(); await expect(page.locator(".cart-line")).toHaveCount(0);
  await page.goto("/shop/sample-tidal-single"); await expect(page.getByRole("button", { name: "Sample unavailable", exact: true })).toBeDisabled();
});

test("corrupt/outdated cart storage, stock reconciliation and cross-tab changes", async ({ page, context }) => {
  await page.goto("/cart");
  await page.screenshot({ path: "qa/artifacts/cart-empty-1280.png", fullPage: true });
  expect((await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"]).analyze()).violations).toEqual([]);
  await page.evaluate(key => localStorage.setItem(key, "broken-json"), CART_KEY); await page.reload(); await expect(page.getByRole("heading", { name: "Your cart is waiting." })).toBeVisible();
  await page.evaluate(key => localStorage.setItem(key, JSON.stringify({ version: 1, lines: [{ id: "missing", quantity: 2 }, { id: "demo-tidal-single", quantity: 1 }, { id: "demo-forest-box", quantity: 200 }] })), CART_KEY);
  await page.reload(); await expect(page.locator(".cart-summary")).toContainText("5 items"); await expect(page.locator(".subtotal")).toContainText("$625.00");
  const other = await context.newPage(); await other.goto("/cart"); await other.getByRole("button", { name: /^Remove / }).click(); await expect(page.getByRole("heading", { name: "Your cart is waiting." })).toBeVisible();
});

test("blocked local storage keeps an in-memory cart and explains persistence limits", async ({ page }) => {
  await page.addInitScript(() => { Storage.prototype.getItem = () => { throw new Error("blocked"); }; Storage.prototype.setItem = () => { throw new Error("blocked"); }; });
  await page.goto("/shop/sample-orbit-single"); await page.getByRole("button", { name: "Add to Cart", exact: true }).click();
  await expect(page.getByText("Your cart could not be saved.", { exact: false })).toBeVisible();
  await page.getByRole("link", { name: "View demo cart" }).click(); await expect(page.locator(".cart-line")).toHaveCount(1);
});
