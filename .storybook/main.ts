import type { StorybookConfig } from '@storybook/react-vite';

/* Storybook design systemu Strefy Klienta — wzorzec: stylistyka nr 13,
   ekrany Portfel i Obligacje korporacyjne. Stories leza poza src/,
   zeby build aplikacji (tsc -b) ich nie sprawdzal. */
const config: StorybookConfig = {
  stories: ['../stories/**/*.mdx', '../stories/**/*.stories.@(ts|tsx)'],
  addons: ['@storybook/addon-essentials', '@storybook/addon-a11y'],
  framework: { name: '@storybook/react-vite', options: {} },
  staticDirs: ['../public'],
  docs: { defaultName: 'Dokumentacja' },
  core: { disableTelemetry: true },
  viteFinal: async (cfg) => ({ ...cfg, base: './' }),
};
export default config;
