import { defineConfig } from "@playwright/test";
export default defineConfig({
  testDir: "./qa",
  timeout: 30_000,
  workers: 1,
  reporter: "list",
  outputDir: "qa/artifacts/results",
  use: { baseURL: `http://localhost:${process.env.QA_PORT || 3000}`, channel: "chrome", headless: true },
});
