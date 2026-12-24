import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const ROUTES = ['/', '/research', '/publications', '/blog', '/lab', '/cv', '/contact'];

test.describe('Phase 1 Smoke, CSP, and Accessibility', () => {
  for (const route of ROUTES) {
    test(`${route} loads cleanly with 1 h1, no overflow, zero CSP violations, WCAG 2.2 AA`, async ({ page }) => {
      const consoleErrors: string[] = [];
      const pageErrors: string[] = [];
      const katexRequests: string[] = [];

      page.on('console', (msg) => {
        if (msg.type() === 'error') consoleErrors.push(msg.text());
      });
      page.on('pageerror', (err) => pageErrors.push(err.message));
      page.on('request', (req) => {
        if (req.url().toLowerCase().includes('katex')) katexRequests.push(req.url());
      });

      await page.addInitScript(() => {
        const w = window as unknown as { __cspv?: string[] };
        w.__cspv = [];
        window.addEventListener('securitypolicyviolation', (e) => {
          w.__cspv?.push(`${e.violatedDirective}: ${e.blockedURI}`);
        });
      });

      const resp = await page.goto(route, { waitUntil: 'networkidle' });
      expect(resp?.status()).toBe(200);
      expect(resp?.headers()['x-content-type-options']).toBe('nosniff');
      expect(resp?.headers()['content-security-policy']).toContain("script-src 'self'");
      expect(resp?.headers()['content-security-policy']).toContain('frame-src https://calendar.google.com');

      await expect(page.locator('h1')).toHaveCount(1);

      const hasOverflow = await page.evaluate(
        () => document.documentElement.scrollWidth > window.innerWidth + 1
      );
      expect(hasOverflow).toBe(false);

      // Non-math skeleton routes must not load KaTeX CSS/fonts
      expect(katexRequests).toEqual([]);

      const cspv = await page.evaluate(() => (window as unknown as { __cspv?: string[] }).__cspv ?? []);
      expect(cspv).toEqual([]);
      expect(pageErrors).toEqual([]);
      expect(consoleErrors).toEqual([]);

      const axe = await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa', 'wcag22aa'])
        .analyze();
      expect(axe.violations).toEqual([]);
    });
  }

  test('Home displays real avatar, B-DNA SVG, and persistent motion toggle', async ({ page }) => {
    await page.goto('/', { waitUntil: 'networkidle' });
    await expect(page.locator('#dna-fallback-svg')).toBeVisible();
    await expect(page.locator('#about')).toBeVisible();

    const avatarLoaded = await page.locator('#about img').evaluate((el) => {
      const img = el as HTMLImageElement;
      return img.complete && img.naturalWidth > 0;
    });
    expect(avatarLoaded).toBe(true);

    const toggle = page.locator('[data-motion-toggle]').first();
    await expect(toggle).toHaveAttribute('aria-pressed', 'false');
    await toggle.click();
    await expect(toggle).toHaveAttribute('aria-pressed', 'true');
    await page.reload({ waitUntil: 'networkidle' });
    await expect(page.locator('[data-motion-toggle]').first()).toHaveAttribute('aria-pressed', 'true');
  });

  test('Mobile navigation drawer opens and closes via Escape', async ({ page, isMobile }, testInfo) => {
    test.skip(testInfo.project.name !== 'mobile' && !isMobile, 'Mobile drawer test');
    await page.goto('/', { waitUntil: 'networkidle' });
    const btn = page.locator('#mobile-menu-toggle');
    const drawer = page.locator('#mobile-menu-drawer');
    await expect(drawer).toBeHidden();
    await btn.click();
    await expect(drawer).toBeVisible();
    await expect(btn).toHaveAttribute('aria-expanded', 'true');
    await page.keyboard.press('Escape');
    await expect(drawer).toBeHidden();
    await expect(btn).toHaveAttribute('aria-expanded', 'false');
  });

  test('Contact Google Calendar facade sends zero pre-click requests and mounts cleanly', async ({ page }) => {
    const gcalRequests: string[] = [];
    page.on('request', (req) => {
      if (req.url().includes('calendar.google.com')) gcalRequests.push(req.url());
    });
    await page.addInitScript(() => {
      const w = window as unknown as { __cspv?: string[] };
      w.__cspv = [];
      window.addEventListener('securitypolicyviolation', (e) => {
        w.__cspv?.push(`${e.violatedDirective}: ${e.blockedURI}`);
      });
    });
    await page.route('https://calendar.google.com/**', (route) =>
      route.fulfill({ status: 200, contentType: 'text/html', body: '<html><body>Calendar Stub</body></html>' })
    );

    await page.goto('/contact', { waitUntil: 'networkidle' });
    expect(gcalRequests).toEqual([]);
    await expect(page.locator('iframe')).toHaveCount(0);

    await page.locator('#load-calendar-btn').click();
    await expect(page.locator('iframe')).toHaveCount(1);
    await expect(page.locator('iframe')).toHaveAttribute('src', /https:\/\/calendar\.google\.com/);

    await page.waitForTimeout(250);
    const cspv = await page.evaluate(() => (window as unknown as { __cspv?: string[] }).__cspv ?? []);
    expect(cspv).toEqual([]);
  });

  test('Custom 404 returns HTTP 404 status with security headers via Workers Static Assets', async ({ page }) => {
    const resp = await page.goto('/missing-route-check');
    expect(resp?.status()).toBe(404);
    expect(resp?.headers()['x-content-type-options']).toBe('nosniff');
    await expect(page.locator('h1')).toContainText('Page not found');
  });
});
