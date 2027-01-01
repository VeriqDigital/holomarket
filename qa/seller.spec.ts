import { test, expect, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { mkdirSync } from "node:fs";

declare global {
  interface Window {
    sellerStorageWrites: string[];
  }
}
async function watchPrivacy(page: Page) {
  const sent: string[] = [];
  page.on("request", request => {
    if (!["GET", "HEAD"].includes(request.method()) || request.url().includes("demo%40example.com") || request.url().includes("DemoSellerContact")) sent.push(`${request.method()} ${request.url()}`);
  });
  await page.addInitScript(() => {
    window.sellerStorageWrites = [];
    const write = Storage.prototype.setItem;
    Storage.prototype.setItem = function(key, value) { window.sellerStorageWrites.push(key); return write.call(this, key, value); };
  });
  return async () => {
    expect(sent).toEqual([]);
    expect(await page.evaluate(() => window.sellerStorageWrites)).toEqual([]);
    expect(await page.evaluate(() => Object.keys(localStorage))).toEqual([]);
    expect(await page.evaluate(() => Object.keys(sessionStorage))).toEqual([]);
  };
}
async function rawFields(page: Page, name = "Sample Fern") {
  await page.getByLabel("Card name", { exact: true }).fill(name);
  await page.getByLabel("Set name (optional)", { exact: true }).fill("Fictional Forest");
  await page.getByLabel("Card number (optional)", { exact: true }).fill("001/100");
  await page.getByRole("combobox", { name: "Condition", exact: true }).selectOption("Not sure");
  await page.getByLabel("Quantity", { exact: true }).fill("2");
}
async function gradedFields(page: Page, company = "PSA") {
  await page.getByLabel("Card name", { exact: true }).fill("Sample Grove");
  await page.getByLabel("Set name (optional)", { exact: true }).fill("Fictional Forest");
  await page.getByLabel("Card number (optional)", { exact: true }).fill("002/100");
  await page.getByRole("combobox", { name: "Grading company", exact: true }).selectOption(company);
  if (company === "Other") await page.getByLabel("Other grading company", { exact: true }).fill("Demo Grading");
  await page.getByLabel("Grade", { exact: true }).fill(company === "Other" ? "Authentic" : "9.5");
  await page.getByLabel("Certification number (optional)", { exact: true }).fill("DEMO / label-A12");
}
async function contactFields(page: Page) {
  await page.getByLabel("First name", { exact: true }).fill("DemoSellerContact");
  await page.getByLabel("Last name", { exact: true }).fill("Preview");
  await page.getByLabel("Email address", { exact: true }).fill("demo@example.com");
}
async function nextReview(page: Page) { await page.getByRole("button", { name: "Continue to review cards", exact: false }).click(); }
async function nextContact(page: Page) { await page.getByRole("button", { name: "Continue to contact information", exact: false }).click(); }
async function nextFinal(page: Page) { await page.getByRole("button", { name: "Continue to final review", exact: false }).click(); }
async function capture(page: Page, name: string, width: number) {
  await page.evaluate(() => document.fonts.ready);
  await page.locator("img").evaluateAll(images => images.forEach(img => img.setAttribute("loading", "eager")));
  for (const image of await page.locator("img").all()) await expect.poll(() => image.evaluate((img: HTMLImageElement) => img.complete && img.naturalWidth > 0)).toBe(true);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), `${name} overflow at ${width}`).toBe(true);
  await expect(page.locator("h1")).toHaveCount(1);
  expect((await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"]).analyze()).violations, `${name} axe at ${width}`).toEqual([]);
  mkdirSync("qa/artifacts", { recursive: true });
  await page.evaluate(() => window.scrollTo({ top: 0, left: 0, behavior: "instant" }));
  await page.screenshot({ path: `qa/artifacts/seller-${name}-${width}.png`, fullPage: true });
}

for (const width of [320, 375, 768, 1024, 1440, 1920]) {
  test(`seller journey at ${width}px: every step, privacy and accessibility`, async ({ page }) => {
    test.setTimeout(150_000);
    const verifyPrivacy = await watchPrivacy(page);
    const errors: string[] = []; page.on("pageerror", error => errors.push(error.message));
    await page.setViewportSize({ width, height: 950 });
    const response = await page.goto("/sell");
    expect(response?.status()).toBe(200); expect(response?.headers()["x-robots-tag"]).toBe("noindex, nofollow");
    await expect(page).toHaveTitle(/Seller Portal/);
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", "noindex, nofollow");
    await expect(page.locator('script[type="application/ld+json"]')).toHaveCount(0);
    await capture(page, "landing", width);
    await page.getByRole("link", { name: "Prepare a demo submission", exact: false }).first().click();
    await expect(page).toHaveURL(/\/sell\/submit$/);
    await page.goto("/sell/manual"); await expect(page).toHaveTitle(/Manual Card Entry/);
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", "noindex, nofollow");
    await expect(page.locator(".seller-notice")).toContainText("Online submissions are unavailable");
    await capture(page, "empty", width);
    await page.getByRole("button", { name: "Add a raw card", exact: false }).click();
    await rawFields(page); await page.getByLabel("Release year (optional)", { exact: true }).fill("2024");
    await page.getByLabel("Finish or variant (optional)", { exact: true }).fill("Holo");
    await capture(page, "add", width);
    await page.getByRole("button", { name: "Save card", exact: true }).click();
    await page.getByRole("button", { name: "Add a graded card", exact: false }).click();
    await gradedFields(page); await capture(page, "graded-form", width);
    await page.getByRole("button", { name: "Save card", exact: true }).click();
    await nextReview(page); await expect(page.locator("#seller-step-heading")).toBeFocused();
    await capture(page, "review", width);
    await nextContact(page); await contactFields(page); await capture(page, "contact", width);
    await nextFinal(page); await capture(page, "final", width);
    await expect(page.locator(".seller-entry-count")).toHaveText("2 entries · 3 cards");
    await page.getByRole("button", { name: "Finish local preview", exact: true }).click();
    await expect(page.getByText("Nothing was submitted. Your local draft has been cleared.", { exact: true })).toBeVisible();
    await capture(page, "complete", width);
    await verifyPrivacy(); expect(errors).toEqual([]);
  });
}

test("homepage, footer and mobile navigation lead to the dedicated seller portal", async ({ page }) => {
  await page.goto("/");
  await page.locator("#sell").getByRole("link", { name: "Sell to Holo Market", exact: false }).click(); await expect(page).toHaveURL(/\/sell$/);
  await page.locator("footer").getByRole("link", { name: "Sell your cards", exact: true }).click(); await expect(page).toHaveURL(/\/sell$/);
  await page.setViewportSize({ width: 375, height: 812 }); await page.goto("/shop");
  await page.getByRole("button", { name: "Menu", exact: true }).click(); await page.getByRole("navigation", { name: "Mobile navigation" }).getByRole("link", { name: "Sell your cards", exact: true }).click();
  await expect(page).toHaveURL(/\/sell$/); await expect(page.getByRole("dialog")).not.toBeVisible();
});

test("raw-only preview, optional fields, backwards navigation and final edit preserve information", async ({ page }) => {
  const verifyPrivacy = await watchPrivacy(page);
  await page.goto("/sell/manual"); await page.getByRole("button", { name: "Add a raw card", exact: false }).click(); await rawFields(page);
  await page.getByRole("button", { name: "Save card", exact: true }).click();
  const stableId = await page.locator(".seller-card-summary h3").getAttribute("id");
  await nextReview(page); await nextContact(page); await contactFields(page);
  await page.getByRole("button", { name: "Back to cards", exact: true }).click();
  await page.getByRole("button", { name: "Edit Sample Fern", exact: true }).click();
  await expect(page.getByLabel("Card name", { exact: true })).toHaveValue("Sample Fern");
  await page.getByLabel("Quantity", { exact: true }).fill("3"); await page.getByRole("button", { name: "Save changes", exact: true }).click();
  await expect(page.locator("#seller-step-heading")).toHaveText("Review cards"); await expect(page.locator(".seller-card-summary h3")).toHaveAttribute("id", stableId!);
  await nextContact(page); await expect(page.getByLabel("Email address", { exact: true })).toHaveValue("demo@example.com");
  await nextFinal(page); await page.getByRole("button", { name: "Edit Sample Fern", exact: true }).click();
  await page.getByLabel("Card name", { exact: true }).fill("Revised Sample Fern"); await page.getByRole("button", { name: "Save changes", exact: true }).click();
  await expect(page.locator("#seller-step-heading")).toHaveText("Final review"); await expect(page.locator(".seller-contact-review")).toContainText("demo@example.com");
  await page.getByRole("button", { name: "Edit contact details", exact: true }).click(); await expect(page.getByLabel("First name", { exact: true })).toHaveValue("DemoSellerContact"); await nextFinal(page);
  await page.getByRole("button", { name: "Finish local preview", exact: true }).click(); await expect(page.getByText("Nothing was submitted. Your local draft has been cleared.", { exact: true })).toBeVisible();
  await verifyPrivacy(); await page.reload(); await expect(page.locator(".seller-entry-count")).toHaveText("0 entries · 0 cards");
});

test("graded-only preview supports Other and flexible unverified certification", async ({ page }) => {
  await page.goto("/sell/manual"); await page.getByRole("button", { name: "Add a graded card", exact: false }).click(); await gradedFields(page, "Other");
  await page.getByRole("button", { name: "Save card", exact: true }).click(); await nextReview(page); await nextContact(page); await contactFields(page); await nextFinal(page);
  await expect(page.locator(".seller-card-summary")).toContainText("Demo Grading"); await expect(page.locator(".seller-card-summary")).toContainText("DEMO / label-A12"); await expect(page.locator(".seller-card-summary")).toContainText("Authentic");
  await page.getByRole("button", { name: "Finish local preview", exact: true }).click(); await expect(page.getByText("Nothing was submitted. Your local draft has been cleared.", { exact: true })).toBeVisible();
});

test("invalid inputs announce errors, focus fields and block progression", async ({ page }) => {
  expect((await page.request.post("/api/seller", { data: {} })).status()).toBe(503);
  await page.goto("/sell/manual"); await nextReview(page); await expect(page.getByRole("status")).toContainText("at least one card");
  await page.getByRole("button", { name: "Add a raw card", exact: false }).click(); await page.getByRole("button", { name: "Save card", exact: true }).click();
  await expect(page.getByLabel("Card name", { exact: true })).toBeFocused(); await expect(page.getByLabel("Card name", { exact: true })).toHaveAttribute("aria-invalid", "true");
  await rawFields(page); await page.getByLabel("Quantity", { exact: true }).fill("1.5"); await page.getByLabel("Release year (optional)", { exact: true }).fill("24"); await page.getByRole("button", { name: "Save card", exact: true }).click();
  await expect(page.locator("#releaseYear-error")).toBeVisible(); await expect(page.locator("#quantity-error")).toBeVisible();
  await page.getByLabel("Quantity", { exact: true }).fill("1"); await page.getByLabel("Release year (optional)", { exact: true }).fill(""); await page.getByRole("button", { name: "Save card", exact: true }).click();
  await nextReview(page); await nextContact(page); await nextFinal(page); await expect(page.getByLabel("First name", { exact: true })).toBeFocused();
  await contactFields(page); await page.getByLabel("Email address", { exact: true }).fill("invalid"); await nextFinal(page); await expect(page.locator("#email-error")).toBeVisible();
  expect((await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"]).analyze()).violations).toEqual([]);
});

test("clear confirmation supports keyboard, cancel, focus return and clears all draft and contact state", async ({ page }) => {
  const verifyPrivacy = await watchPrivacy(page);
  await page.goto("/sell/manual"); await page.getByRole("button", { name: "Add a raw card", exact: false }).click(); await rawFields(page); await page.getByRole("button", { name: "Save card", exact: true }).click();
  await nextReview(page); await nextContact(page); await contactFields(page);
  const clear = page.getByRole("button", { name: "Clear submission", exact: true }); await clear.click();
  const dialog = page.getByRole("dialog"); await expect(dialog).toBeVisible(); await expect(dialog.getByRole("button", { name: "Keep editing", exact: true })).toBeFocused();
  await page.keyboard.press("Shift+Tab"); await expect(dialog.getByRole("button", { name: "Clear draft", exact: true })).toBeFocused();
  expect((await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"]).analyze()).violations).toEqual([]);
  await page.keyboard.press("Escape"); await expect(dialog).not.toBeVisible(); await expect(clear).toBeFocused(); await expect(page.getByLabel("Email address", { exact: true })).toHaveValue("demo@example.com");
  await clear.click(); await dialog.getByRole("button", { name: "Clear draft", exact: true }).click(); await expect(page.locator(".seller-entry-count")).toHaveText("0 entries · 0 cards");
  await expect(page.locator("#seller-step-heading")).toBeFocused();
  await page.getByRole("button", { name: "Add a graded card", exact: false }).click(); await gradedFields(page); await page.getByRole("button", { name: "Save card", exact: true }).click(); await nextReview(page); await nextContact(page);
  await expect(page.getByLabel("Email address", { exact: true })).toHaveValue(""); await verifyPrivacy();
});
