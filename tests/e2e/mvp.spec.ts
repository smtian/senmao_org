import { readdirSync, readFileSync } from 'node:fs';
import { load } from 'js-yaml';
import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const DETAIL_ROUTES = [
  '/research/gmgc',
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

  test('Blog and RSS expose only published notes and load math styles on demand', async ({ page, request }) => {
    const files = readdirSync('src/content/blog').filter(file => /\.mdx?$/.test(file));
    const response = await request.get('/rss.xml');
    expect(response.ok()).toBeTruthy();
    const xml = await response.text();
    expect(xml).toContain('<language>en</language>');
    let published = 0;
    for (const file of files) {
      const raw = readFileSync(`src/content/blog/${file}`, 'utf8');
      const meta = load(raw.split(/^---\s*$/m)[1] ?? '') as { draft?: boolean; hasMath?: boolean };
      const path = '/blog/' + file.replace(/\.mdx?$/, '');
      if (meta.draft) {
        expect((await request.get(path)).status()).toBe(404);
        expect(xml).not.toContain(path + '/');
        continue;
      }
      published++;
      expect(xml).toContain(path + '/');
      expect((await page.goto(path))?.status()).toBe(200);
      await expect(page.locator('link[href="/katex/katex.min.css"]')).toHaveCount(meta.hasMath ? 1 : 0);
      if (await page.locator('pre code').count()) {
        await page.locator('.code-copy-btn').first().click();
        await expect(page.locator('#code-copy-status')).toContainText('Copied code block');
      }
    }
    await page.goto('/blog');
    await expect(page.locator('[data-blog-item]')).toHaveCount(published);
    if (!published) {
      await expect(page.locator('main')).toContainText('No posts yet.');
      await expect(page.locator('[data-blog-tag]')).toHaveCount(0);
      expect(xml).not.toContain('<item>');
      await expect(page.locator('main a[href="/rss.xml"]')).toHaveCount(0);
    }
  });

  test('Home links only to four first-author papers', async ({page}) => {
    await page.goto('/');
    const papers = page.locator('a[href^="/publications/#"]');
    await expect(papers).toHaveCount(4);
    for (const href of await papers.evaluateAll(nodes => nodes.map(a => (a as HTMLAnchorElement).hash))) {
      await page.goto('/publications/' + href);
      await expect(page.locator(href)).toHaveAttribute('data-credit', 'first');
    }
  });

  test('Publications supports filtering, URL query sync, strict OA badges, and BibTeX copy', async ({ page }) => {
    await page.goto('/publications', { waitUntil: 'networkidle' });
    const total = await page.locator('[data-pub-item]').count();
    expect(total).toBeGreaterThanOrEqual(13);
    await expect(page.locator('#tian2025qgait [data-oa-badge]')).toHaveCount(0);
    await expect(page.locator('#pub-type option[value="software"]')).toHaveCount(0);
    await page.getByText('Other', {exact:true}).click();
    await expect(page.locator('#guo3applications')).toBeVisible();
    await page.click('#pub-reset');
    await page.locator('label:has([name=role][value=first])').click();
    await expect(page.locator('#pi2023comprehensive')).toBeVisible();
    await expect(page.locator('#guo3applications')).toBeHidden();
    await page.click('#more-filters');
    await page.selectOption('#pub-year', '2025');
    await expect(page.locator('#tian2025qgait')).toBeVisible();
    await expect(page.locator('#pi2023comprehensive')).toBeHidden();
    await page.click('#pub-reset');
    await page.fill('#pub-search', 'QGait');
    await page.getByText('BIO', {exact:true}).click();
    await expect(page.locator('[data-pub-item]:visible')).toHaveCount(0);
    await page.getByText('CS', {exact:true}).click();
    await page.locator('label:has([name=role][value=first])').click();
    expect(page.url()).toContain('role=first');
    await page.reload();
    await expect(page.locator('[name=domain]:checked')).toHaveValue('CS');
    await expect(page.locator('[data-pub-item]:visible')).toHaveCount(1);
    await page.click('#pub-reset');
    await expect(page.locator('[data-pub-item]:visible')).toHaveCount(total);

    await page.locator('[data-pub-item] summary').first().click();
    await page.locator('[data-copy-bibtex]').first().click();
    await expect(page.locator('#pub-copy-status')).toContainText('Copied BibTeX');
  });

  test('Research page renders 4 dual-track stages separating physical scale from computational pipeline', async ({ page }) => {
    await page.goto('/research', { waitUntil: 'networkidle' });
    await expect(page.locator('main a[href="/lab/"]')).toHaveCount(0);
    await expect(page.locator('main a[href="/research/gmgc/"]')).toBeInViewport();
    await expect(page.locator('[data-eco-stage]')).toHaveCount(4);
    await expect(page.locator('[aria-labelledby="questions"] h3')).toHaveCount(3);
    const bodyText = await page.locator('main').innerText();
    expect(bodyText).toContain('PHYSICAL SPATIAL SCALE');
    expect(bodyText).toContain('NO METRIC UNITS');
    expect(bodyText).toContain('10⁴ m – 10⁰ m');
    expect(bodyText).toContain('Reads → Contigs → MAGs');
  });

  test('Lab page renders Personal Lab directory with research-lib, no SSN SVG, and zero GitHub API calls', async ({ page }) => {
    const ghApiReqs: string[] = [];
    page.on('request', (req) => {
      if (req.url().includes('api.github.com')) ghApiReqs.push(req.url());
    });

    await page.goto('/lab', { waitUntil: 'networkidle' });
    await expect(page.locator('#protein-net-fallback-svg')).toHaveCount(0);
    await expect(page.locator('canvas')).toHaveCount(0);

    const text = await page.locator('main').innerText();
    expect(text).toContain('research-lib');
    expect(ghApiReqs).toEqual([]);
  });

  test('CV page syncs publications/tools and inverts to white background in print media', async ({ page }) => {
    await page.goto('/cv', { waitUntil: 'networkidle' });
    const cvText = await page.locator('main').innerText();
    expect(cvText).toContain('Translational Research Institute');
    expect(cvText).toContain('ByteDance');
    expect(cvText).toContain('OPPO');
    expect(cvText).not.toMatch(/GPA|IELTS|Self-learned|Cattle/);
    await expect(page.locator('.cv-publications li')).toHaveCount(6);
    expect(cvText).toContain('QGait');
    expect(cvText).toContain('research-lib');
    await page.evaluate(() => { window.print = () => document.body.setAttribute('data-printed', 'yes'); });
    await page.click('#cv-print-btn');
    await expect(page.locator('body')).toHaveAttribute('data-printed', 'yes');

    await page.emulateMedia({ media: 'print' });
    await expect(page.locator('h1')).toBeVisible();
    await expect(page.locator('#cv-print-btn')).toBeHidden();
    const printColors = await page.evaluate(() => {
      const body = getComputedStyle(document.body);
      const h1 = getComputedStyle(document.querySelector('h1')!);
      return { bg: body.backgroundColor, fg: h1.color };
    });
    expect(printColors.bg).toBe('rgb(255, 255, 255)');
    expect(printColors.fg).toBe('rgb(0, 0, 0)');
  });
});
