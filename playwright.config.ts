import fs from 'node:fs';
import { defineConfig } from '@playwright/test';

const localChrome = '/usr/bin/google-chrome';
const useLocalChrome = fs.existsSync(localChrome);
const baseURL = process.env.BASE_URL ?? 'http://127.0.0.1:8789';

export default defineConfig({
  testDir: './tests/e2e',
  timeout: 30_000,
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 1 : 0,
  use: {
    baseURL,
    launchOptions: useLocalChrome
      ? {
          executablePath: localChrome,
          args: ['--no-sandbox', '--disable-dev-shm-usage'],
        }
      : undefined,
  },
  projects: [
    {
      name: 'desktop',
      use: { viewport: { width: 1440, height: 900 } },
    },
    {
      name: 'mobile',
      use: { viewport: { width: 390, height: 844 } },
    },
  ],
});
