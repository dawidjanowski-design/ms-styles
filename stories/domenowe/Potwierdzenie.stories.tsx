import type { Meta, StoryObj } from '@storybook/react';
import { Potwierdzenie } from '../../src/components/Potwierdzenie';
import { OFERTY_PUBLICZNE } from '../../src/data/ofertaV10';
import { zl } from '../../src/components/kwota';

/**
 * Potwierdzenie zlecenia — wąska karta (480 px) na środku ekranu po złożeniu zlecenia.
 * Ikona, tytuł, jedno zdanie o tym, co stanie się dalej, szczegóły w szarym bloku i dwie akcje równej szerokości:
 * druga po lewej, główna (grafitowa) po prawej. Nagłówek ekranu znika — potwierdzenie jest jedyną treścią.
 *
 * Używane po: wypłacie gotówki, zapisie na emisję. Potwierdzenie w modalu (Asset Management) — Kontenery/Modal.
 */
const meta: Meta<typeof Potwierdzenie> = {
  title: 'Domenowe/Potwierdzenie',
  component: Potwierdzenie,
  parameters: { layout: 'padded' },
  decorators: [(S) => <div style={{ background: 'var(--screen-bg)', padding: 32 }}><S /></div>],
};
export default meta;
type S = StoryObj<typeof Potwierdzenie>;

const go = () => {};
const E = OFERTY_PUBLICZNE[0];
const KWOTA = 10 * E.unit;

/** Wypłata gotówki (kwota przykładowa). */
export const Wyplata: S = {
  name: 'Wypłata',
  args: {
    title: 'Zlecenie wypłaty przyjęte',
    sub: '10 000,00 PLN trafi na rachunek mBank …4821 w ciągu 2 dni roboczych.',
    rows: [
      ['Z rachunku', 'Główny · 00-00-006858'],
      ['Na rachunek', 'mBank …4821'],
      ['Kwota', '10 000,00 PLN'],
      ['Status', 'Przyjęte do realizacji'],
    ],
    secondary: { label: 'Nowa wypłata', onClick: go },
    primary: { label: 'Przejdź do portfela', onClick: go },
  },
};

/** Zapis na emisję publiczną (pierwsza emisja z Oferty). */
export const Zapis: S = {
  args: {
    title: 'Zapis złożony',
    sub: `Zablokowaliśmy ${zl(KWOTA)} PLN na rachunku Główny. O przydziale poinformujemy po zakończeniu zapisów.`,
    rows: [
      ['Emisja', `${E.issuer} · ${E.series.toLowerCase()}`],
      ['Z rachunku', 'Główny · 00-00-006858'],
      ['Kwota zapisu', `${zl(KWOTA)} PLN`],
      ['Liczba obligacji', '10'],
      ['Status', 'Oczekuje na przydział'],
    ],
    secondary: { label: 'Wróć do oferty', onClick: go },
    primary: { label: 'Przejdź do portfela', onClick: go },
  },
};

/** Jedna akcja — gdy nie ma sensownej drugiej drogi. */
export const JednaAkcja: S = {
  name: 'Jedna akcja',
  args: { ...Wyplata.args, secondary: undefined },
};
