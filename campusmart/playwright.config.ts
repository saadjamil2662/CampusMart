import { defineConfig } from "@playwright/test";
export default defineConfig({
  testMatch: "**/flow.spec.ts",
  timeout: 90000,
  use: { channel: "chrome", baseURL: "http://localhost:3000" },
});
