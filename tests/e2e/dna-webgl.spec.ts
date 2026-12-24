import fs from 'node:fs';
import { test, expect, chromium } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const localChrome = '/usr/bin/google-chrome';
const executablePath = fs.existsSync(localChrome) ? localChrome : undefined;

const NON_HOME_ROUTES = ['/research', '/publications', '/blog', '/lab', '/cv', '/contact'];

test.describe('Phase 3 Home 3D B-DNA WebGL Progressive Enhancement', () => {
  test('Non-home routes never load Three.js or mount a WebGL canvas', async ({ page }) => {
    for (const route of NON_HOME_ROUTES) {
      const threeReqs: string[] = [];
      const listener = (req: import('@playwright/test').Request) => {
        if (/three|dna-helix/i.test(req.url())) {
          threeReqs.push(req.url());
        }
      };
      page.on('request', listener);
      await page.goto(route, { waitUntil: 'networkidle' });
      expect(threeReqs, `Unexpected Three.js request on ${route}`).toEqual([]);
      await expect(page.locator('canvas')).toHaveCount(0);
      page.off('request', listener);
    }
  });

  test('Reduced-motion keeps static SVG fallback and skips Three.js download', async ({ page }) => {
    const threeReqs: string[] = [];
    page.on('request', (req) => {
      if (/three|dna-helix/i.test(req.url())) threeReqs.push(req.url());
    });

    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/', { waitUntil: 'networkidle' });
    await expect(page.locator('#dna-stage')).toHaveAttribute('data-renderer', 'svg');
    await expect(page.locator('#dna-fallback-svg')).toBeVisible();
    await expect(page.locator('#dna-fallback-svg')).toHaveCSS('opacity', '1');
    await expect(page.locator('canvas')).toHaveCount(0);
    expect(threeReqs).toEqual([]);
  });

  test('Paused motion preference persists across reload and skips Three.js download', async ({ page }) => {
    await page.goto('/', { waitUntil: 'networkidle' });
    const toggle = page.locator('[data-motion-toggle]').first();
    await toggle.click();
    await expect(toggle).toHaveAttribute('aria-pressed', 'true');

    const threeReqs: string[] = [];
    page.on('request', (req) => {
      if (/three|dna-helix/i.test(req.url())) threeReqs.push(req.url());
    });

    await page.reload({ waitUntil: 'networkidle' });
    await expect(page.locator('[data-motion-toggle]').first()).toHaveAttribute('aria-pressed', 'true');
    await expect(page.locator('#dna-stage')).toHaveAttribute('data-renderer', 'svg');
    await expect(page.locator('canvas')).toHaveCount(0);
    expect(threeReqs).toEqual([]);
  });

  test('WebGL-disabled browser degrades gracefully to static inline SVG', async ({ baseURL }, testInfo) => {
    test.skip(testInfo.project.name !== 'desktop', 'Dedicated Chromium launch test runs once on desktop');
    const browser = await chromium.launch({
      ...(executablePath ? { executablePath } : {}),
      args: ['--no-sandbox', '--disable-dev-shm-usage', '--disable-webgl', '--disable-3d-apis'],
    });
    const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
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

    await page.goto(baseURL ?? 'http://127.0.0.1:8789', { waitUntil: 'networkidle' });
    await expect(page.locator('#dna-stage')).toHaveAttribute('data-renderer', 'svg');
    await expect(page.locator('#dna-fallback-svg')).toBeVisible();
    await expect(page.locator('canvas')).toHaveCount(0);

    const cspv = await page.evaluate(() => (window as unknown as { __cspv?: string[] }).__cspv ?? []);
    expect(cspv).toEqual([]);
    expect(consoleErrors).toEqual([]);
    expect(pageErrors).toEqual([]);
    await browser.close();
  });

  test('Live Three.js WebGL2 mounts, pauses/resumes, passes axe, and recovers from webglcontextlost', async ({ baseURL }, testInfo) => {
    test.skip(testInfo.project.name !== 'desktop', 'Dedicated SwiftShader WebGL2 test runs once on desktop');
    const browser = await chromium.launch({
      ...(executablePath ? { executablePath } : {}),
      args: [
        '--no-sandbox',
        '--disable-dev-shm-usage',
        '--use-gl=angle',
        '--use-angle=swiftshader',
        '--enable-unsafe-swiftshader',
      ],
    });
    const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    const page = await context.newPage();
    const consoleErrors: string[] = [];
    const pageErrors: string[] = [];
    page.on('console', (msg) => {
      if (msg.type() === 'error') consoleErrors.push(msg.text());
    });
    page.on('pageerror', (err) => pageErrors.push(err.message));

    // Allow SwiftShader software WebGL2 in headless test without altering production code
    await page.addInitScript(() => {
      const w = window as unknown as { __cspv?: string[] };
      w.__cspv = [];
      window.addEventListener('securitypolicyviolation', (e) => {
        w.__cspv?.push(`${e.violatedDirective}: ${e.blockedURI}`);
      });

      const origGetContext = HTMLCanvasElement.prototype.getContext;
      HTMLCanvasElement.prototype.getContext = function (
        this: HTMLCanvasElement,
        type: string,
        attrs?: unknown
      ) {
        if ((type === 'webgl2' || type === 'webgl') && attrs && typeof attrs === 'object') {
          const clean = { ...(attrs as Record<string, unknown>) };
          delete clean.failIfMajorPerformanceCaveat;
          return origGetContext.call(this, type as 'webgl2', clean);
        }
        return origGetContext.call(this, type as 'webgl2', attrs as WebGLContextAttributes | undefined);
      } as typeof HTMLCanvasElement.prototype.getContext;
    });

    await page.goto(baseURL ?? 'http://127.0.0.1:8789', { waitUntil: 'networkidle' });
    await expect(page.locator('#dna-stage')).toHaveAttribute('data-renderer', 'webgl', { timeout: 10_000 });
    await expect(page.locator('canvas')).toHaveCount(1);

    const dims = await page.locator('canvas').evaluate((el) => {
      const c = el as HTMLCanvasElement;
      return { w: c.width, h: c.height };
    });
    expect(dims.w).toBeGreaterThan(0);
    expect(dims.h).toBeGreaterThan(0);

    const cspv = await page.evaluate(() => (window as unknown as { __cspv?: string[] }).__cspv ?? []);
    expect(cspv).toEqual([]);
    expect(pageErrors).toEqual([]);
    expect(consoleErrors).toEqual([]);

    const axe = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag22aa'])
      .analyze();
    expect(axe.violations).toEqual([]);

    // Pause motion tears down WebGL and restores SVG fallback
    const toggle = page.locator('[data-motion-toggle]').first();
    await toggle.click();
    await expect(page.locator('#dna-stage')).toHaveAttribute('data-renderer', 'svg');
    await expect(page.locator('canvas')).toHaveCount(0);
    await expect(page.locator('#dna-fallback-svg')).toHaveCSS('opacity', '1');

    // Resume motion re-mounts WebGL cleanly
    await toggle.click();
    await expect(page.locator('#dna-stage')).toHaveAttribute('data-renderer', 'webgl', { timeout: 10_000 });
    await expect(page.locator('canvas')).toHaveCount(1);

    // Simulated webglcontextlost gracefully destroys renderer and restores SVG fallback
    await page.locator('canvas').evaluate((canvas) => {
      canvas.dispatchEvent(new Event('webglcontextlost', { cancelable: true }));
    });
    await expect(page.locator('#dna-stage')).toHaveAttribute('data-renderer', 'svg');
    await expect(page.locator('canvas')).toHaveCount(0);
    await expect(page.locator('#dna-fallback-svg')).toHaveCSS('opacity', '1');
    expect(pageErrors).toEqual([]);

    await browser.close();
  });
});
