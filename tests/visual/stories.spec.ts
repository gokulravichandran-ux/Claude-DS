import { readFileSync, existsSync } from 'node:fs';
import { expect, test } from '@playwright/test';

interface IndexEntry {
  id: string;
  type: 'story' | 'docs';
  tags?: string[];
}

const indexPath = 'storybook-static/index.json';
const entries: IndexEntry[] = existsSync(indexPath)
  ? Object.values(
      (JSON.parse(readFileSync(indexPath, 'utf8')) as { entries: Record<string, IndexEntry> }).entries,
    )
  : [];
// Stories tagged "!visual" are skipped (e.g. animations that can never be stable).
const stories = entries.filter((e) => e.type === 'story' && !e.tags?.includes('!visual'));

for (const theme of ['light', 'dark'] as const) {
  for (const story of stories) {
    test(`${story.id} (${theme})`, async ({ page }) => {
      await page.goto(`/iframe.html?id=${story.id}&viewMode=story&globals=theme:${theme}`);
      await page.waitForLoadState('networkidle');
      await page.evaluate(() => document.fonts.ready);
      // Stories tagged "overlay" show floating panels rendered outside the story root: capture the viewport.
      const target = story.tags?.includes('overlay') ? page : page.locator('#storybook-root');
      await expect(target).toHaveScreenshot(`${story.id}--${theme}.png`);
    });
  }
}

test('storybook index is readable', () => {
  expect(existsSync(indexPath), 'run "npm run build-storybook" first').toBe(true);
});
