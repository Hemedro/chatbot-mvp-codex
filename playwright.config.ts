import { defineConfig } from "@playwright/test";

export default defineConfig({
  testDir: "./apps/widget/tests/integration",
  use: {
    baseURL: "http://localhost:5173",
    headless: true,
  },
});
