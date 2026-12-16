import { addons } from '@storybook/manager-api';
import { create } from '@storybook/theming/create';

addons.setConfig({
  theme: create({
    base: 'light',
    brandTitle: 'Michael / Ström · Design System',
    brandUrl: 'https://dawidjanowski-design.github.io/ms-styles/',
    fontBase: 'Inter, -apple-system, "Segoe UI", sans-serif',
    colorPrimary: '#343434',
    colorSecondary: '#343434',
    appBg: '#f7f7f7',
    appContentBg: '#ffffff',
    textColor: '#343434',
    textMutedColor: '#98918b',
    barSelectedColor: '#343434',
  }),
  sidebar: { showRoots: true },
});
