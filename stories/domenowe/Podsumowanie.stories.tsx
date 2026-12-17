import type { Meta, StoryObj } from '@storybook/react';
import { SummaryCard } from '../../src/components/CorpBondsV10';
import { CURRENCIES, type Currency } from '../../src/data/currencies';
import { jednostka, kwota, podsumowanie } from '../../src/data/corpMath';

/* Te same wyliczenia co na ekranie Obligacji: wartosc z podsumowania serii, dopisek zalezny od waluty. */
const props = (currency: Currency) => {
  const [calosc, dec] = kwota(podsumowanie(currency).value, currency).split(',');
  return {
    currency,
    calosc,
    dec,
    udzial: currency === 'Łącznie' ? '41,6% wartości całego portfela' : `wszystkie pozycje w ${jednostka(currency)}`,
    rachunki: 4,
  };
};

/**
 * Nagłówek ekranu klasy aktywów (Obligacje korporacyjne): wartość bieżąca z udziałem w portfelu,
 * cztery kafelki metryk (nazwa, wartość, dopisek) i liczniki składu w stopce.
 */
const meta: Meta<typeof SummaryCard> = {
  title: 'Domenowe/Podsumowanie klasy aktywów',
  component: SummaryCard,
  args: props('Łącznie'),
  render: (a) => <SummaryCard {...props(a.currency)} />,
  argTypes: { currency: { control: 'inline-radio', options: CURRENCIES } },
  decorators: [(S) => <div style={{ maxWidth: 1240 }}><S /></div>],
};
export default meta;
type S = StoryObj<typeof SummaryCard>;

export const Obligacje: S = { name: 'Obligacje korporacyjne' };
export const Euro: S = { name: 'Waluta EUR', args: { currency: 'EUR' } };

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
