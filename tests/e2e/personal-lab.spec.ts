import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const LAB_DETAIL_ROUTES = [
  '/lab/sample-ssn-viewer',
  '/lab/sample-domain-hmm-cli',
  '/lab/sample-field-notes-web',
  '/lab/sample-reading-digest-experiment',
];

test.describe('Phase 5 Personal Lab Portal', () => {
  test('/lab has zero Canvas2D/WebGL/GSAP, zero GitHub API calls, and supports category & status filtering', async ({ page }) => {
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
    await expect(page.locator('[data-lab-item]')).toHaveCount(5);

    // Filter by non-scientific Website category
    const websiteBtn = page.locator('[data-lab-category="Website"]');
    await websiteBtn.click();
    await expect(websiteBtn).toHaveAttribute('aria-pressed', 'true');
    await expect(page.locator('[data-lab-item]:visible')).toHaveCount(1);
    await expect(page.locator('#lab-count')).toContainText('Showing 1 of 5');

    // Closed-source website hides Source link and does NOT default license to MIT
    const websiteCard = page.locator('[data-lab-item]:visible').first();
    await expect(websiteCard).toContainText('Field Notes Atlas (Sample)');
    await expect(websiteCard.locator('a', { hasText: 'Source' })).toHaveCount(0);
    await expect(websiteCard).not.toContainText('License:');
    await expect(websiteCard).not.toContainText('MIT');
    await expect(websiteCard.locator('.media-seamless-screenshot img')).toBeVisible();

    // Reset category and filter by undeployed status "In Development"
    await page.locator('[data-lab-category=""]').click();
    await page.selectOption('#lab-status', 'In Development');
    await expect(page.locator('[data-lab-item]:visible')).toHaveCount(1);
    const expCard = page.locator('[data-lab-item]:visible').first();
    await expect(expCard).toContainText('Paper Digest Scratchpad (Sample)');
    await expect(expCard).toContainText('Not deployed');
    await expect(expCard.locator('a', { hasText: 'Launch' })).toHaveCount(0);
    await expect(expCard.locator('a', { hasText: 'Source' })).toHaveCount(0);

    // Empty combination shows empty filter message
    await page.locator('[data-lab-category="Website"]').click();
    await expect(page.locator('[data-lab-item]:visible')).toHaveCount(0);
    await expect(page.locator('#lab-empty-filter')).toBeVisible();

    expect(forbiddenReqs).toEqual([]);
  });

  test('/lab/sample-ssn-viewer renders cover image, screenshot gallery, subdomain note, and citation copy', async ({ page }) => {
    await page.goto('/lab/sample-ssn-viewer', { waitUntil: 'networkidle' });
    await expect(page.locator('#screenshots-heading')).toBeVisible();
    await expect(page.locator('section[aria-labelledby="screenshots-heading"] figure')).toHaveCount(2);
    await expect(page.locator('main')).toContainText('ssn-sample.senmao.org');
    await expect(page.locator('main')).toContainText('Apache-2.0');

    await page.locator('#tool-copy-citation').click();
    await expect(page.locator('#tool-copy-status')).toContainText('Copied citation.');
  });

  test('/lab/sample-reading-digest-experiment omits missing optional metadata without MIT fallback', async ({ page }) => {
    await page.goto('/lab/sample-reading-digest-experiment', { waitUntil: 'networkidle' });
    const mainText = await page.locator('main').innerText();
    expect(mainText).toContain('Experiment');
    expect(mainText).toContain('In Development');
    expect(mainText).not.toContain('License');
    expect(mainText).not.toContain('MIT');
    expect(mainText).not.toContain('Version');
    await expect(page.locator('a', { hasText: 'Launch Project' })).toHaveCount(0);
    await expect(page.locator('a', { hasText: 'Source Repository' })).toHaveCount(0);
    await expect(page.locator('#screenshots-heading')).toHaveCount(0);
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
