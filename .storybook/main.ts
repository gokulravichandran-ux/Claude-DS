import { defineMain } from '@storybook/react-vite/node';

export default defineMain({
  stories: ['../docs/**/*.mdx', '../src/**/*.mdx', '../src/**/*.stories.@(ts|tsx)'],
  addons: ['@storybook/addon-vitest', '@storybook/addon-a11y', '@storybook/addon-docs'],
  framework: '@storybook/react-vite',
  staticDirs: [{ from: './assets', to: '/assets' }],
  core: { disableTelemetry: true },
});
