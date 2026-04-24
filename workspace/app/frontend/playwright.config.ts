import { defineConfig, devices } from '@playwright/test';

/**
 * Playwright configuration for Conquistador end-to-end smoke tests.
 *
 * The web build is served via `vite preview` so we don't depend on a
 * live `npm run dev` socket. Tests live under `e2e/` so they don't get
 * picked up by Vite's `tsconfig` `include`. Single browser (Chromium)
 * is enough for boot/regression checks ; cross-browser matrices belong
 * in CI rather than the local skeleton.
 */
export default defineConfig({
  testDir: './e2e',
  fullyParallel: false,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  workers: 1,
  reporter: process.env.CI ? 'github' : 'list',
  timeout: 30_000,
  use: {
    baseURL: 'http://localhost:4173',
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
  },
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'], viewport: { width: 1366, height: 768 } },
    },
  ],
  webServer: {
    // `vite preview` serves the production build statically. We bind to
    // 4173 (default) and reuse an already-running instance so re-running
    // the test suite locally doesn't spawn duplicate servers.
    command: 'npm run preview -- --port 4173 --strictPort',
    url: 'http://localhost:4173',
    reuseExistingServer: !process.env.CI,
    timeout: 60_000,
  },
});
