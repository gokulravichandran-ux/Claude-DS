import path from 'node:path';
import { storybookTest } from '@storybook/addon-vitest/vitest-plugin';
import { playwright } from '@vitest/browser-playwright';
import { defineConfig } from 'vitest/config';

// Two test projects:
// - unit: plain Node tests for scripts and pure logic (*.test.ts)
// - storybook: every story renders in a real Chromium, runs its play() interaction test and an axe accessibility check
export default defineConfig({
  test: {
    passWithNoTests: true,
    projects: [
      {
        test: {
          name: 'unit',
          environment: 'node',
          include: ['src/**/*.test.ts', 'scripts/**/*.test.ts'],
        },
      },
      {
        extends: true,
        plugins: [storybookTest({ configDir: path.join(import.meta.dirname, '.storybook') })],
        test: {
          name: 'storybook',
          browser: {
            enabled: true,
            headless: true,
            // CHROME_PATH lets the tests use a locally installed Chrome; CI installs Playwright's Chromium.
            provider: playwright({
              launchOptions: process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : {},
            }),
            instances: [{ browser: 'chromium' }],
          },
        },
      },
    ],
  },
});
