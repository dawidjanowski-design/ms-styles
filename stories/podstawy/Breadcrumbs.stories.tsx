import type { Meta, StoryObj } from '@storybook/react';
import { Breadcrumbs } from '../../src/components/Breadcrumbs';

const go = () => {};

/**
 * Okruszki — nad tytułem każdego ekranu szczegółów. Kolejne poziomy to linki (muted, hover: ink),
 * ostatni poziom to bieżący ekran (bez linku). Separator: strzałka 13 px.
 * Pierwszy poziom to zawsze sekcja z menu głównego (Portfel, Oferta).
 */
const meta: Meta<typeof Breadcrumbs> = {
  title: 'Podstawy/Breadcrumbs',
  component: Breadcrumbs,
  args: {
    items: [{ label: 'Portfel', onClick: go }, { label: 'Obligacje korporacyjne' }],
  },
};
export default meta;
type S = StoryObj<typeof Breadcrumbs>;

/** Klasa aktywów — 2 poziomy. */
export const DwaPoziomy: S = { name: 'Dwa poziomy' };

/** Seria obligacji — 4 poziomy (najgłębszy ekran w Portfelu). */
export const Seria: S = {
  args: {
    items: [
      { label: 'Portfel', onClick: go },
      { label: 'Aktywa', onClick: go },
      { label: 'Obligacje korporacyjne', onClick: go },
      { label: 'VEHIS · Seria M' },
    ],
  },
};

/** Strategia Asset Management — 3 poziomy. */
export const Strategia: S = {
  args: {
    items: [{ label: 'Portfel', onClick: go }, { label: 'Asset Management', onClick: go }, { label: 'Strategia konserwatywna' }],
  },
};

/** Poziom bez akcji — tekst w kolorze linku, bez hovera. */
export const PoziomBezLinku: S = {
  name: 'Poziom bez linku',
  args: { items: [{ label: 'Portfel', onClick: go }, { label: 'Rachunki' }, { label: 'IKE' }] },
};
