import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const LAB_DETAIL_ROUTES = [
  '/lab/research-lib',
  '/lab/shift-ward',
];

test.describe('Phase 5 Personal Lab Portal', () => {
  test('/lab has zero Canvas2D/WebGL/GSAP, zero GitHub API calls, and hides redundant filters for two local projects', async ({ page }) => {
    const forbiddenReqs: string[] = [];
    page.on('request', (req) => {
      const url = req.url().toLowerCase();
      if (
        url.includes('api.github.com') ||
        url.includes('dna-helix') ||
        url.includes('eco-journey') ||
        url.includes('three') ||
        url.includes('gsap')
      ) {
        forbiddenReqs.push(req.url());
      }
    });

    const resp = await page.goto('/lab', { waitUntil: 'networkidle' });
    expect(resp?.status()).toBe(200);
    await expect(page.locator('#protein-net-fallback-svg')).toHaveCount(0);
    await expect(page.locator('canvas')).toHaveCount(0);
    await expect(page.locator('[data-lab-category], #lab-status')).toHaveCount(0);
    await expect(page.locator('[data-lab-section="Research"] h2')).toHaveText('Research Software');
    await expect(page.locator('[data-lab-section="Research"] [data-lab-item]:visible h3')).toHaveText(['ResearchLib']);
    await expect(page.locator('[data-lab-section="General"] h2')).toHaveText('Everyday & General Tools');
    await expect(page.locator('[data-lab-section="General"] [data-lab-item]:visible h3')).toHaveText(['ShiftWard']);

    const viewport = page.viewportSize();
    if (viewport && viewport.width >= 1024) {
      const researchBox = await page.locator('[data-lab-section="Research"]').boundingBox();
      const generalBox = await page.locator('[data-lab-section="General"]').boundingBox();
      expect(researchBox).not.toBeNull();
      expect(generalBox).not.toBeNull();
      expect(Math.abs((researchBox?.y ?? 0) - (generalBox?.y ?? 0))).toBeLessThan(4);
      expect(generalBox!.x).toBeGreaterThanOrEqual(researchBox!.x + researchBox!.width - 1);

      const researchCard = await page.locator('[data-lab-section="Research"] [data-lab-item]').first().boundingBox();
      const generalCard = await page.locator('[data-lab-section="General"] [data-lab-item]').first().boundingBox();
      expect(researchCard).not.toBeNull();
      expect(generalCard).not.toBeNull();
      expect(Math.abs(researchCard!.width - generalCard!.width)).toBeLessThan(2);
      expect(Math.abs(researchCard!.y - generalCard!.y)).toBeLessThan(2);
      expect(Math.abs(researchCard!.height - generalCard!.height)).toBeLessThan(2);
    }
    expect(forbiddenReqs).toEqual([]);
  });

  test('ResearchLib omits missing optional metadata without a license fallback', async ({ page }) => {
    await page.goto('/lab/research-lib');
    const mainText = await page.locator('main').innerText();
    await expect(page.locator('h1')).toHaveText('ResearchLib');
    await expect(page.locator('a[href="/rlib.py"]')).toHaveCount(1);
    expect(mainText).toContain('curl -fsSL https://senmao.org/rlib.py | python3 -');
    expect(mainText).toContain('rlib mcp install');
    expect(mainText).toContain('Research');
    expect(mainText).toContain('Local');
    expect(mainText).not.toContain('License');
    expect(mainText).not.toContain('MIT');
    expect(mainText).not.toContain('Version');
    await expect(page.locator('a', { hasText: 'Launch Project' })).toHaveCount(0);
    await expect(page.locator('a', { hasText: 'Source Repository' })).toHaveCount(1);
    await expect(page.locator('#screenshots-heading')).toHaveCount(0);
  });

  test('ShiftWard reflects shift-left philosophy and updated subcommands', async ({ page }) => {
    await page.goto('/lab/shift-ward');
    const mainText = await page.locator('main').innerText();
    await expect(page.locator('h1')).toHaveText('ShiftWard');
    await expect(page.locator('a[href="/shiftw.py"]')).toHaveCount(1);
    expect(mainText).toContain('curl -fsSL https://senmao.org/shiftw.py | python3 -');
    expect(mainText).toContain('Catch it in review once. Let your repo catch it next time.');
    expect(mainText).toContain('shiftw init --dry-run');
    expect(mainText).toContain('./scripts/check --strict');
    expect(mainText).toContain('shiftw update-gate');
    await expect(page.locator('a', { hasText: 'Source Repository' })).toHaveCount(1);
  });

  for (const route of LAB_DETAIL_ROUTES) {
    test(`${route} passes HTTP 200, single h1, zero overflow, zero CSP violations, WCAG 2.2 AA`, async ({ page }) => {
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

      const resp = await page.goto(route, { waitUntil: 'networkidle' });
      expect(resp?.status()).toBe(200);
      await expect(page.locator('h1')).toHaveCount(1);

      const hasOverflow = await page.evaluate(
        () => document.documentElement.scrollWidth > window.innerWidth + 1
      );
      expect(hasOverflow).toBe(false);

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
});
