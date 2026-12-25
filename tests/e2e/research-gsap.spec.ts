import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const NON_RESEARCH_ROUTES = ['/', '/publications', '/blog', '/lab', '/cv', '/contact'];

test.describe('Phase 4 /research Dual-Track GSAP Choreography', () => {
  test('Non-research routes never load GSAP or eco-journey', async ({ page }) => {
    for (const route of NON_RESEARCH_ROUTES) {
      const gsapReqs: string[] = [];
      const listener = (req: import('@playwright/test').Request) => {
        if (/gsap|eco-journey/i.test(req.url())) {
          gsapReqs.push(req.url());
        }
      };
      page.on('request', listener);
      await page.goto(route, { waitUntil: 'networkidle' });
      expect(gsapReqs, `Unexpected GSAP request on ${route}`).toEqual([]);
      page.off('request', listener);
    }
  });

  test('Mobile keeps stacked static plates and skips GSAP download', async ({ page, isMobile }, testInfo) => {
    test.skip(testInfo.project.name !== 'mobile' && !isMobile, 'Mobile static-plate test');
    const gsapReqs: string[] = [];
    page.on('request', (req) => {
      if (/gsap|eco-journey/i.test(req.url())) gsapReqs.push(req.url());
    });

    await page.goto('/research', { waitUntil: 'networkidle' });
    await expect(page.locator('[data-eco-journey]')).toHaveAttribute('data-eco-mode', 'static');
    await expect(page.locator('[data-eco-stage]')).toHaveCount(4);
    expect(gsapReqs).toEqual([]);

    const hasOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth + 1
    );
    expect(hasOverflow).toBe(false);

    const axe = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag22aa'])
      .analyze();
    expect(axe.violations).toEqual([]);
  });

  test('Desktop mounts GSAP ScrollTrigger, syncs dual tracks on scroll, passes axe, and obeys pause/resume', async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== 'desktop', 'Desktop GSAP ScrollTrigger test');
    const consoleErrors: string[] = [];
    const pageErrors: string[] = [];
    page.on('console', (msg) => {
      if (msg.type() === 'error') consoleErrors.push(msg.text());
    });
    page.on('pageerror', (err) => pageErrors.push(err.message));

    await page.addInitScript(() => {
      const w = window as unknown as { __cspv?: string[] };
      w.__cspv = [];
      window.addEventListener('securitypolicyviolation', (e) => {
        w.__cspv?.push(`${e.violatedDirective}: ${e.blockedURI}`);
      });
    });

    await page.goto('/research', { waitUntil: 'networkidle' });
    await expect(page.locator('[data-eco-journey]')).toHaveAttribute('data-eco-mode', 'gsap', { timeout: 10_000 });
    await expect(page.locator('[data-eco-active-phys]')).toContainText('10⁴ m – 10⁰ m');
    await expect(page.locator('[data-eco-active-comp]')).toContainText('Samples & Metadata');

    // Scroll Stage 04 into viewport center (instant scroll so smooth CSS doesn't delay test)
    await page.evaluate(() => {
      const stage4 = document.querySelector('[data-eco-stage="04"]');
      if (stage4) {
        const rect = stage4.getBoundingClientRect();
        const top = rect.top + window.scrollY - window.innerHeight * 0.45;
        window.scrollTo({ top, behavior: 'instant' });
      }
    });
    await page.waitForTimeout(350);

    await expect(page.locator('[data-eco-stage="04"]')).toHaveAttribute('data-active', 'true');
    await expect(page.locator('[data-eco-active-phys]')).toContainText('10⁻⁹ m – 10⁻¹⁰ m (Å)');
    await expect(page.locator('[data-eco-active-comp]')).toContainText('Gene families × Habitats');

    const cspv = await page.evaluate(() => (window as unknown as { __cspv?: string[] }).__cspv ?? []);
    expect(cspv).toEqual([]);
    expect(consoleErrors).toEqual([]);
    expect(pageErrors).toEqual([]);

    const axe = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag22aa'])
      .analyze();
    expect(axe.violations).toEqual([]);

    // Pause motion reverts ScrollTrigger cleanly; resume re-mounts
    const toggle = page.locator('[data-motion-toggle]').first();
    await toggle.click();
    await expect(page.locator('[data-eco-journey]')).toHaveAttribute('data-eco-mode', 'static');
    await toggle.click();
    await expect(page.locator('[data-eco-journey]')).toHaveAttribute('data-eco-mode', 'gsap', { timeout: 10_000 });
  });

  test('Desktop reduced-motion keeps static mode and skips GSAP download', async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== 'desktop', 'Desktop reduced-motion test');
    const gsapReqs: string[] = [];
    page.on('request', (req) => {
      if (/gsap|eco-journey/i.test(req.url())) gsapReqs.push(req.url());
    });

    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/research', { waitUntil: 'networkidle' });
    await expect(page.locator('[data-eco-journey]')).toHaveAttribute('data-eco-mode', 'static');
    expect(gsapReqs).toEqual([]);
  });
});
