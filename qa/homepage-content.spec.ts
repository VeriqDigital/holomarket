import { test, expect, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { readFileSync } from "node:fs";
import { assertLiveHeroFits } from "./hero-assertions";

test.skip(process.env.QA_SHOPIFY_FIXTURES !== "1", "Synthetic Shopify fixtures only.");
const scenario = process.env.QA_HOMEPAGE_CONTENT || "complete";
const art: Record<string, string> = {
  "synthetic-home-hero": "forest-box",
  "synthetic-home-singles": "orbit-single",
  "synthetic-home-slabs": "lunar-slab",
  "synthetic-home-sealed": "moss-pack",
  "synthetic-featured": "moss-pack",
  "synthetic-qa": "tidal-single",
};

async function interceptImages(page: Page, fail = false) {
  await page.route("**/_next/image?*", route => {
    const url = new URL(route.request().url()).searchParams.get("url") ?? "";
    if (url.startsWith("/")) return route.fallback();
    const key = url.split("/").at(-1)?.replace(".png", "") ?? "";
    if (!art[key] || (fail && key.startsWith("synthetic-home-"))) return route.fulfill({ status: 404 });
    return route.fulfill({ contentType: "image/svg+xml", body: readFileSync("public/catalog/" + art[key] + ".svg") });
  });
}

async function assertFeatured(page: Page) {
  const cards = page.locator("#catalog .product-card");
  await expect(cards.locator("h3")).toHaveText([
    "Synthetic single with a longer collectible product name", "Synthetic sealed pack",
  ]);
  await expect(cards.locator(".product-price")).toHaveText(["$12.00", "$25.00"]);
  await expect(cards.locator(".availability")).toHaveText(["Available · 4 in stock", "Available · 1 in stock"]);
  await expect(cards.nth(1).locator("img")).toHaveAttribute("src", /synthetic-featured/);
  await expect(page.locator("#catalog .demo-note")).toContainText("Checkout is not yet enabled");
}

for (const width of [320, 375, 768, 1024, 1440, 1920]) {
  test(`merchant homepage at ${width}px`, async ({ page }) => {
    test.skip(scenario !== "complete");
    const errors: string[] = [];
    page.on("pageerror", error => errors.push(error.message));
    await interceptImages(page);
    await page.setViewportSize({ width, height: 950 });
    const response = await page.goto("/");
    expect(response?.headers()["x-robots-tag"]).toBe("noindex, nofollow");
    await expect(page.locator(".hero .eyebrow")).toHaveText("Collector spotlight");
    await expect(page.locator(".hero h1")).toHaveText("Find your next favorite.");
    await expect(page.locator(".hero-description")).toContainText("Choose a card for your collection.");
    await expect(page.locator(".hero-live-media img")).toHaveAttribute("src", /synthetic-home-hero/);
    await expect(page.locator(".hero-live-media img")).toHaveAttribute("alt", "Synthetic collection display");
    await expect(page.locator(".hero a")).toHaveAttribute("href", "/collections/singles");
    await expect(page.locator(".hero a")).toHaveText("Browse singles");
    await assertLiveHeroFits(page);
    await assertFeatured(page);
    for (const [category, image] of [["singles", "singles"], ["graded", "slabs"], ["sealed", "sealed"]]) {
      const tile = page.locator(".category-" + category);
      await expect(tile).toHaveAttribute("href", "/collections/" + category);
      await expect(tile.locator("img")).toHaveAttribute("src", new RegExp("synthetic-home-" + image));
    }
    await page.evaluate(() => document.fonts.ready);
    await page.locator("img").evaluateAll(images => Promise.all(images.map(async img => {
      img.setAttribute("loading", "eager");
      await (img as HTMLImageElement).decode();
    })));
    expect((await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"]).analyze()).violations).toEqual([]);
    await page.screenshot({ path: `qa/artifacts/home-merchant-${width}.png`, fullPage: true });
    expect(errors).toEqual([]);
  });
}

test("navigate with the merchant CTA and each category tile", async ({ page }) => {
  test.skip(scenario !== "complete");
  await interceptImages(page);
  for (const [selector, path] of [
    [".hero a", "/collections/singles"], [".category-singles", "/collections/singles"],
    [".category-graded", "/collections/graded"], [".category-sealed", "/collections/sealed"],
  ]) {
    await page.goto("/");
    await page.locator(selector).press("Enter");
    await expect(page).toHaveURL(path);
    await expect(page.locator("h1")).toBeVisible();
  }
});

test("failed image downloads revert to local artwork without replacing copy or merchandise", async ({ page }) => {
  test.skip(scenario !== "complete");
  await interceptImages(page, true);
  await page.goto("/");
  await expect(page.locator(".hero-live-media img")).toHaveAttribute("src", /\/catalog\/forest-box\.svg$/);
  await expect(page.locator(".category-singles img")).toHaveAttribute("src", /\/catalog\/orbit-single\.svg$/);
  await expect(page.locator(".category-graded img")).toHaveAttribute("src", /\/catalog\/lunar-slab\.svg$/);
  await expect(page.locator(".category-sealed img")).toHaveAttribute("src", /\/catalog\/moss-pack\.svg$/);
  await expect(page.locator(".hero h1")).toHaveText("Find your next favorite.");
  await assertLiveHeroFits(page);
  await assertFeatured(page);
});

test("only mapped content crosses the server boundary", async ({ page }) => {
  test.skip(scenario !== "complete");
  await interceptImages(page);
  const responses: Promise<string>[] = [];
  page.on("response", response => {
    if (response.url().includes("/_next/static/") && response.url().includes(".js")) responses.push(response.text());
  });
  const response = await page.goto("/");
  await page.waitForLoadState("networkidle");
  const content = [await response!.text(), ...await Promise.all(responses)].join("\n");
  expect(content).not.toMatch(/synthetic-qa-token|SHOPIFY_STOREFRONT_PRIVATE_TOKEN|Shopify-Storefront-Private-Token|query HomepageContent|extended_data/);
});

test("missing, incomplete, malformed and failed reads use independent fallbacks", async ({ page }) => {
  test.skip(scenario === "complete");
  await interceptImages(page);
  const response = await page.goto("/");
  expect(response?.status()).toBe(200);
  if (scenario === "featured-error") {
    await expect(page.locator(".hero h1")).toHaveText("Find your next favorite.");
    await expect(page.locator(".hero-live-media img")).toHaveAttribute("src", /synthetic-home-hero/);
    await expect(page.locator("#catalog .product-card")).toHaveCount(0);
    await expect(page.locator("#catalog [role=status]")).toContainText("temporarily unavailable");
  } else {
    await expect(page.locator(".hero .eyebrow")).toHaveText("Featured preview");
    await expect(page.locator(".hero h1")).toHaveText(scenario === "partial" ? "Find your next favorite." : /Sealed booster\s*boxes\./);
    await expect(page.locator(".hero-description")).toContainText("A fresh pack.");
    await expect(page.locator(".hero a")).toHaveText("Shop Cards");
    await expect(page.locator(".hero a")).toHaveAttribute("href", "/shop");
    await expect(page.locator(".hero-live-media img")).toHaveAttribute("src", scenario === "malformed" ? /synthetic-home-hero/ : /\/catalog\/forest-box\.svg$/);
    await expect(page.locator(".category-singles img")).toHaveAttribute("src", scenario === "partial" ? /synthetic-home-singles/ : /\/catalog\/orbit-single\.svg$/);
    await expect(page.locator(".category-graded img")).toHaveAttribute("src", /\/catalog\/lunar-slab\.svg$/);
    await expect(page.locator(".category-sealed img")).toHaveAttribute("src", /\/catalog\/moss-pack\.svg$/);
    await expect(page.locator(".hero [onerror]")).toHaveCount(0);
    await assertFeatured(page);
  }
  await assertLiveHeroFits(page);
  expect(await response!.text()).not.toContain("Synthetic homepage access error");
});
