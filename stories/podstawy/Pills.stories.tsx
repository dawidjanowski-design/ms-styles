import type { Meta, StoryObj } from '@storybook/react';
import { useState } from 'react';
import { Pills } from '../../src/components/ui';

/**
 * Przełącznik segmentowy. Stoi nad sekcją, wyrównany do prawej — nigdy w karcie; nigdy dwa obok siebie (drugi wybór jako dropdown).
 *
 * Aktywny segment to osobny wskaźnik pod przyciskami: przy zmianie wyboru przesuwa się na nowe miejsce i dopasowuje
 * szerokość (220 ms, krzywa `--ease`), tekst zostaje nad nim. W spoczynku wygląda jak zwykła biała pigułka.
 * Przy `prefers-reduced-motion` przeskakuje od razu. Kliknij inne segmenty, żeby zobaczyć ruch —
 * najlepiej widać go przy segmentach różnej szerokości (Asset Management).
 */
const meta: Meta<typeof Pills> = {
  title: 'Podstawy/Pills',
  component: Pills,
  args: { items: ['Łącznie', 'PLN', 'EUR', 'USD'], value: 'Łącznie', locked: false },
  render: (args) => {
    const [v, setV] = useState(args.value);
    return <Pills {...args} value={v} onChange={setV} />;
  },
};
export default meta;
type S = StoryObj<typeof Pills>;

export const Waluty: S = {};
export const Okres: S = { args: { items: ['12M', '24M', 'Od początku'], value: '12M' } };
export const Widok: S = { args: { items: ['Aktywa', 'Rachunki'], value: 'Aktywa' } };
export const OkresyAM: S = { name: 'Okresy (Asset Management)', args: { items: ['1M', '3M', '6M', 'YTD', '1R', '3L', 'Inne'], value: 'YTD' } };
export const Wycena: S = { args: { items: ['Nominał', 'Wartość'], value: 'Nominał' } };
export const Zablokowany: S = { args: { locked: true } };
