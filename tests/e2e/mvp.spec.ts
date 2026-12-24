import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const DETAIL_ROUTES = [
  '/research/sample-metagenomic-niche-reconstruction',
  '/blog/sample-profile-hmm-viterbi-notes',
  '/blog/sample-reproducible-metagenome-pipelines',
  '/lab/sample-ssn-viewer',
];

test.describe('Phase 2 Static Academic MVP', () => {
  for (const route of DETAIL_ROUTES) {
    test(`${route} loads cleanly with 1 h1, no overflow, zero CSP violations, WCAG 2.2 AA`, async ({ page }) => {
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
      expect(resp?.headers()['content-security-policy']).toContain("script-src 'self'");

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

  test('KaTeX assets load ONLY on hasMath: true blog posts', async ({ page }) => {
    const mathReqs: string[] = [];
    page.on('request', (req) => {
      if (req.url().toLowerCase().includes('katex')) mathReqs.push(req.url());
    });

    await page.goto('/blog/sample-profile-hmm-viterbi-notes', { waitUntil: 'networkidle' });
    await expect(page.locator('.katex-display').first()).toBeVisible();
    await expect(page.locator('link[href="/katex/katex.min.css"]')).toHaveCount(1);
    expect(mathReqs.some((u) => u.includes('/katex/katex.min.css'))).toBe(true);

    const nonMathReqs: string[] = [];
    page.on('request', (req) => {
      if (req.url().toLowerCase().includes('katex')) nonMathReqs.push(req.url());
    });
    await page.goto('/blog/sample-reproducible-metagenome-pipelines', { waitUntil: 'networkidle' });
    await expect(page.locator('link[href="/katex/katex.min.css"]')).toHaveCount(0);
    expect(nonMathReqs).toEqual([]);
  });

  test('Draft blog post is excluded from /blog, detail route returns 404, and /rss.xml is valid', async ({ page, request }) => {
    await page.goto('/blog', { waitUntil: 'networkidle' });
    await expect(page.locator('body')).not.toContainText('Unpublished Draft Note');

    const draftResp = await request.get('/blog/sample-unpublished-draft-note');
    expect(draftResp.status()).toBe(404);

    const rssResp = await request.get('/rss.xml');
    expect(rssResp.status()).toBe(200);
    const xml = await rssResp.text();
    expect(xml).toContain('<rss');
    expect(xml).toContain('sample-profile-hmm-viterbi-notes');
    expect(xml).toContain('sample-reproducible-metagenome-pipelines');
    expect(xml).not.toContain('sample-unpublished-draft-note');
  });

  test('Blog code block copy button updates aria-live status', async ({ page }) => {
    await page.goto('/blog/sample-profile-hmm-viterbi-notes', { waitUntil: 'networkidle' });
    const copyBtn = page.locator('.code-copy-btn').first();
    await expect(copyBtn).toBeVisible();
    await copyBtn.click();
    await expect(page.locator('#code-copy-status')).toContainText('Copied code block');
  });

  test('Publications supports filtering, URL query sync, strict OA badges, and BibTeX copy', async ({ page }) => {
    await page.goto('/publications', { waitUntil: 'networkidle' });
    await expect(page.locator('[data-pub-item]')).toHaveCount(4);
    // Strict OA invariant: only 2 explicit openAccess: true entries show badge (omitted defaults false)
    await expect(page.locator('[data-oa-badge]')).toHaveCount(2);

    await page.selectOption('#pub-role', 'corresponding');
    await expect(page.locator('[data-pub-item]:visible')).toHaveCount(1);
    expect(page.url()).toContain('role=corresponding');

    await page.reload({ waitUntil: 'networkidle' });
    await expect(page.locator('#pub-role')).toHaveValue('corresponding');
    await expect(page.locator('[data-pub-item]:visible')).toHaveCount(1);

    await page.click('#pub-reset');
    await expect(page.locator('[data-pub-item]:visible')).toHaveCount(4);

    await page.locator('[data-copy-bibtex]').first().click();
    await expect(page.locator('#pub-copy-status')).toContainText('Copied BibTeX');
  });

  test('Research page renders 4 dual-track stages separating physical scale from computational pipeline', async ({ page }) => {
    await page.goto('/research', { waitUntil: 'networkidle' });
    await expect(page.locator('[data-eco-stage]')).toHaveCount(4);
    const bodyText = await page.locator('main').innerText();
    expect(bodyText).toContain('PHYSICAL SPATIAL SCALE');
    expect(bodyText).toContain('NO METRIC UNITS');
    expect(bodyText).toContain('10⁴ m – 10⁰ m');
    expect(bodyText).toContain('Reads → Contigs → MAGs');
  });

  test('Lab page renders interactive SSN cluster controls, explicit licenses, and zero GitHub API calls', async ({ page }) => {
    const ghApiReqs: string[] = [];
    page.on('request', (req) => {
      if (req.url().includes('api.github.com')) ghApiReqs.push(req.url());
    });

    await page.goto('/lab', { waitUntil: 'networkidle' });
    await expect(page.locator('#protein-net-fallback-svg')).toBeVisible();

    const bridgesBtn = page.locator('[data-ssn-btn="bridges"]');
    await bridgesBtn.click();
    await expect(bridgesBtn).toHaveAttribute('aria-pressed', 'true');
    await expect(page.locator('#lab-ssn-stage')).toHaveAttribute('data-active-cluster', 'bridges');
    await expect(page.locator('#ssn-cluster-status')).toContainText('amber connector nodes');

    const text = await page.locator('main').innerText();
    expect(text).toContain('Apache-2.0');
    expect(text).toContain('BSD-3-Clause');
    expect(text).toContain('GPL-3.0-or-later');
    expect(ghApiReqs).toEqual([]);
  });

  test('CV page syncs publications/tools and inverts to white background in print media', async ({ page }) => {
    await page.goto('/cv', { waitUntil: 'networkidle' });
    const cvText = await page.locator('main').innerText();
    expect(cvText).toContain('Atlas of Multidomain Bridge Nodes');
    expect(cvText).toContain('SSN Viewer (Sample)');
    expect(cvText).toContain('Apache-2.0');

    await page.emulateMedia({ media: 'print' });
    const printColors = await page.evaluate(() => {
      const body = getComputedStyle(document.body);
      const h1 = getComputedStyle(document.querySelector('h1')!);
      return { bg: body.backgroundColor, fg: h1.color };
    });
    expect(printColors.bg).toBe('rgb(255, 255, 255)');
    expect(printColors.fg).toBe('rgb(0, 0, 0)');
  });
});
