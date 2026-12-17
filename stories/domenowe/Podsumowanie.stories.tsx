import type { Meta, StoryObj } from '@storybook/react';
import { SummaryCard } from '../../src/components/CorpBondsV10';
import { CURRENCIES } from '../../src/data/currencies';

/**
 * Nagłówek ekranu klasy aktywów (Obligacje korporacyjne): wartość bieżąca z udziałem w portfelu,
 * cztery kafelki metryk (nazwa, wartość, dopisek) i liczniki składu w stopce.
 */
const meta: Meta<typeof SummaryCard> = {
  title: 'Domenowe/Podsumowanie klasy aktywów',
  component: SummaryCard,
  args: { currency: 'Łącznie', calosc: '1 792 922', dec: '00 PLN', udzial: '41,6% wartości całego portfela', rachunki: 4 },
  argTypes: { currency: { control: 'inline-radio', options: CURRENCIES } },
  decorators: [(S) => <div style={{ maxWidth: 1240 }}><S /></div>],
};
export default meta;
type S = StoryObj<typeof SummaryCard>;

export const Obligacje: S = { name: 'Obligacje korporacyjne' };
export const Euro: S = { name: 'Waluta EUR', args: { currency: 'EUR', calosc: '124 000', dec: '00 EUR', udzial: '12,4% wartości portfela w EUR', rachunki: 2 } };

/** Pojedynczy kafelek metryki z nagłówka — nazwa, wartość, dopisek. */
export const Kafelek: S = {
  name: 'Kafelek metryki',
  render: () => (
    <div className="resultStat" style={{ maxWidth: 300 }}>
      <span className="resultStat__label">Śr. rentowność (ważona)</span>
      <span className="resultStat__value">7,50%</span>
      <span className="resultStat__sub">do wykupu, w skali roku</span>
    </div>
  ),
};
