import { defineConfig, devices } from "@playwright/test";

// Runs against the production build (base path /sortimo-planner/) via vite preview.
// PW_PORT picks another port so parallel worktrees (helpers) can test at the same time.
const PORT = Number(process.env.PW_PORT ?? 4173);
const URL = `http://localhost:${PORT}/sortimo-planner/`;
export default defineConfig({
  testDir: "tests",
  testMatch: /.*\.spec\.ts/,
  timeout: 240_000,
  workers: 1,
  reporter: [["list"]],
  use: { baseURL: URL },
  projects: [
    { name: "chromium", use: { ...devices["Desktop Chrome"] } },
    { name: "firefox", use: { ...devices["Desktop Firefox"] } },
    { name: "webkit", use: { ...devices["Desktop Safari"] } },
    { name: "phone", use: { ...devices["iPhone 14"] } },
  ],
  webServer: { command: `npx vite preview --port ${PORT} --strictPort --bypass-lock`, url: URL, reuseExistingServer: false },
});
