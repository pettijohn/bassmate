import { defineConfig } from '@playwright/test';

// E2E tests run the built static site from dist/.
// Chromium runs with the sandbox disabled: this deployment's containers lack
// the user-namespace support Chromium's setuid sandbox needs. Strictly scoped
// to local test runs — nothing about the shipped site changes.
export default defineConfig({
  testDir: './e2e',
  use: {
    baseURL: 'http://localhost:4173',
    trace: 'retain-on-failure',
  },
  projects: [
    {
      name: 'chromium',
      use: {
        browserName: 'chromium',
        launchOptions: {
          args: ['--no-sandbox', '--disable-dev-shm-usage'],
        },
      },
    },
  ],
  webServer: {
    command: 'npx serve dist -l 4173 --no-clipboard',
    url: 'http://localhost:4173',
    reuseExistingServer: true,
  },
});