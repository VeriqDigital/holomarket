import { expect, test } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

test.skip(process.env.QA_SELLER_FIXTURES !== "1", "Requires isolated seller provider fixtures.");

test.beforeEach(async ({ page }) => {
  await page.route("https://challenges.cloudflare.com/**", route => route.fulfill({
    contentType: "application/javascript",
    body: `window.turnstile = {
      render(element, options) {
        this.options = options;
        element.textContent = "Synthetic verification";
        this.reset();
        return "qa";
      },
      reset() { this.options.callback("synthetic-" + crypto.randomUUID()); },
      remove() {}
    };`,
  }));
  await page.route("**/api/seller", async route => {
    const response = await route.fetch({ headers: {
      ...route.request().headers(), origin: "https://seller.example.test", "sec-fetch-site": "same-origin",
      host: "seller.example.test", "x-vercel-forwarded-for": "192.0.2.1",
    } });
    await route.fulfill({ response });
  });
});

test("only the public site key reaches seller pages and browser assets", async ({ page }) => {
  const responses: Promise<string>[] = [];
  page.on("response", response => {
    if (response.url().includes("/_next/static/") && response.url().includes(".js")) responses.push(response.text());
  });
  for (const path of ["/sell", "/sell/submit", "/sell/manual"]) {
    const response = await page.goto(path);
    const html = await response!.text();
    if (path !== "/sell") expect(html).toContain("synthetic_site");
    responses.push(Promise.resolve(html));
    await page.waitForLoadState("networkidle");
  }
  const publicData = (await Promise.all(responses)).join("\n");
  for (const secret of ["re_synthetic_qa", "synthetic_secret", "sender@example.test", "merchant@example.test",
    "synthetic_redis_token", "synthetic-qa.upstash.io", "b".repeat(64), "RESEND_API_KEY",
    "UPSTASH_REDIS_REST_TOKEN", "UPSTASH_REDIS_REST_URL", "SELLER_DIGEST_KEY", "TURNSTILE_SECRET_KEY"]) {
    expect(publicData.includes(secret)).toBe(false);
  }
});

test("mobile CSV drop, phone-only contact, retry and repeated clicks", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 780 });
  await page.goto("/sell/submit");
  const drop = page.locator(".csv-drop");
  const files = await page.evaluateHandle(() => {
    const data = new DataTransfer();
    data.items.add(new File(["Card,Count\nFern,2"], "test.csv"));
    data.items.add(new File(["Card,Count\nGrove,1"], "extra.csv"));
    return data;
  });
  await drop.dispatchEvent("drop", { dataTransfer: files });
  await expect(page.locator("#csv-error")).toContainText("just one");
  await files.evaluate(data => data.items.remove(1));
  await drop.dispatchEvent("drop", { dataTransfer: files });
  await expect(drop).toContainText("test.csv");
  await page.getByRole("button", { name: /Continue to contact/ }).click();
  await page.getByLabel("First name").fill("Sample");
  await page.getByLabel("Last name").fill("Seller");
  await page.getByLabel("Phone number").fill("555-010-1234");
  await page.getByLabel("Additional notes").fill("Retry fixture");
  await page.getByRole("button", { name: /Continue to final/ }).click();
  const submit = page.getByRole("button", { name: "Submit for review" });
  await expect(submit).toBeEnabled();
  expect((await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"]).analyze()).violations).toEqual([]);
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
  await page.screenshot({ path: "qa/artifacts/seller-enabled-review-320.png", fullPage: true });
  const posts: string[] = [];
  const timestamps: string[] = [];
  page.on("request", request => {
    if (request.method() === "POST") {
      posts.push(request.url());
      timestamps.push(request.postDataJSON().submittedAt);
    }
  });
  await submit.focus();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("button", { name: "Sending…" })).toBeDisabled();
  await page.keyboard.press("Enter");
  await expect(page.locator(".seller-review [role=alert]")).toContainText("couldn’t confirm");
  await expect(page.locator(".seller-review")).toContainText("555-010-1234");
  await expect(page.locator(".seller-review")).toContainText("test.csv");
  await expect(page.locator(".seller-complete")).toHaveCount(0);
  await submit.click();
  await expect(page.locator(".seller-complete")).toContainText(/HM-[A-F0-9]{16}/);
  expect(posts).toHaveLength(2);
  expect(timestamps[0]).toMatch(/^\d{4}-\d\d-\d\dT/);
  expect(timestamps[1]).toBe(timestamps[0]);
  expect(await page.evaluate(() => [localStorage.length, sessionStorage.length])).toEqual([0, 0]);
});

test("manual raw and graded submission with keyboard edit and removal", async ({ page }) => {
  await page.goto("/sell/manual");
  for (const name of ["Fern", "Remove me"]) {
    await page.getByRole("button", { name: /Add a raw card/ }).click();
    await page.getByLabel("Card name").fill(name);
    await page.getByLabel("Game (optional)").fill("Synthetic game");
    await page.getByRole("button", { name: "Save card" }).click();
  }
  await page.getByRole("button", { name: "Remove Remove me" }).press("Enter");
  await page.getByRole("button", { name: "Remove card" }).click();
  await page.getByRole("button", { name: /Add a graded card/ }).click();
  await page.getByLabel("Card name").fill("Grove");
  await page.getByLabel("Grading company").selectOption("PSA");
  await page.getByLabel("Grade", { exact: true }).fill("9");
  await page.getByRole("button", { name: "Save card" }).click();
  await page.getByRole("button", { name: /Continue to review/ }).click();
  await page.getByRole("button", { name: "Edit Fern" }).click();
  await page.getByLabel("Quantity").fill("3");
  await page.getByRole("button", { name: "Save changes" }).click();
  await page.getByRole("button", { name: /Continue to contact/ }).click();
  await page.getByLabel("First name").fill("Sample");
  await page.getByLabel("Last name").fill("Seller");
  await page.getByLabel("Email address").fill("person@example.test");
  await page.getByRole("button", { name: /Continue to final/ }).click();
  await expect(page.locator(".seller-entry-count")).toHaveText("2 entries · 4 cards");
  await page.getByRole("button", { name: "Submit for review" }).click();
  await expect(page.locator(".seller-complete")).toContainText(/HM-[A-F0-9]{16}/);
  await expect(page.locator(".seller-card-summary")).toHaveCount(0);
});
