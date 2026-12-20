import { defineConfig, devices } from "@playwright/test";

// Runs against the production build (base path /sortimo-planner/) via vite preview.
export default defineConfig({
  testDir: "tests",
  testMatch: /.*\.spec\.ts/,
  timeout: 240_000,
  workers: 1,
  reporter: [["list"]],
  use: { baseURL: "http://localhost:4173/sortimo-planner/" },
  projects: [
    { name: "chromium", use: { ...devices["Desktop Chrome"] } },
    { name: "firefox", use: { ...devices["Desktop Firefox"] } },
    { name: "webkit", use: { ...devices["Desktop Safari"] } },
    { name: "phone", use: { ...devices["iPhone 14"] } },
  ],
  webServer: { command: "npx vite preview --port 4173 --strictPort", url: "http://localhost:4173/sortimo-planner/", reuseExistingServer: false },
});
