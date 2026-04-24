import { test, expect } from '@playwright/test';

/**
 * Smoke tests covering the application boot path. These checks must pass
 * for any merge candidate :
 *   1. The Home screen renders without throwing.
 *   2. The Conquistador title is visible (catches missing assets / theme
 *      crashes that previously bricked the menu).
 *   3. localStorage seeded with a stale theme id does not crash the boot
 *      (regression guard for the `Cannot read properties of undefined`
 *      bug fixed in commit b9ef2b0c).
 */

test.describe('Boot', () => {
  test('Home renders the Conquistador title', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('h1', { hasText: /CONQUISTADOR/i })).toBeVisible({ timeout: 10_000 });
  });

  test('Stale themeId in localStorage does not crash the boot', async ({ page }) => {
    // Seed the stale value before the app mounts.
    await page.addInitScript(() => {
      window.localStorage.setItem('conquistador_theme_pref', 'this-theme-no-longer-exists');
    });
    await page.goto('/');
    // The error boundary message must NOT appear ; the title must.
    await expect(page.locator('h1', { hasText: /ERREUR CRITIQUE/i })).toHaveCount(0);
    await expect(page.locator('h1', { hasText: /CONQUISTADOR/i })).toBeVisible({ timeout: 10_000 });
  });

  test('Quitter Conquistador button is hidden under plain web', async ({ page }) => {
    // No Electron bridge in headless Chromium → the quit button must not
    // surface (otherwise it would fall back to `window.close()` which is
    // a no-op outside windows opened by script).
    await page.goto('/');
    await expect(page.locator('text=Quitter Conquistador')).toHaveCount(0);
  });
});
