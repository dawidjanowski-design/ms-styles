import type { Preview } from '@storybook/react';
import '../src/styles/tokens.css';
import '../src/styles/app.css';
import './preview.css';

/* Atrybuty, ktore aplikacja ustawia dla stylistyki nr 13 (App.tsx). Bez nich
   tokeny i reguly [data-variant='13'] nie wejda i komponenty wygladaja inaczej. */
const html = document.documentElement;
html.setAttribute('data-style', '10');
html.setAttribute('data-variant', '13');
html.setAttribute('data-family', '10');
html.setAttribute('data-v11', '');
html.setAttribute('data-v12', '');
try {
  localStorage.setItem('ms-style', '13');
  localStorage.setItem('ms-client', 'dj');
} catch {
  /* brak storage */
}

const preview: Preview = {
  parameters: {
    layout: 'padded',
    controls: { expanded: true, matchers: { color: /(background|color)$/i } },
    backgrounds: {
      default: 'Ekran',
      values: [
        { name: 'Ekran', value: '#f7f7f7' },
        { name: 'Karta', value: '#ffffff' },
      ],
    },
    options: {
      storySort: {
        order: ['Start', ['Wprowadzenie', 'Zasady'], 'Tokeny', ['Kolory', 'Typografia', 'Odstępy', 'Promienie i cienie', 'Ruch'], 'Podstawy', 'Kontenery', 'Dane', 'Wykresy', 'Domenowe', 'Wzorce'],
      },
    },
    a11y: { config: { rules: [] } },
  },
  tags: ['autodocs'],
};
export default preview;
