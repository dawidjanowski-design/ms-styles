import type { Meta, StoryObj } from '@storybook/react';
import { AssetCard, CashOverview } from '../../src/components/Portfolio';
import { VIEWS } from '../../src/data/currencies';

const ASSETS = VIEWS['Łącznie'].assets;

/** Karta klasy aktywów: nazwa z kolorem klasy, kwota, metryki, pasek udziału. */
const meta: Meta<typeof AssetCard> = {
  title: 'Domenowe/Karta klasy aktywów',
  component: AssetCard,
  args: { asset: ASSETS[0], styleId: '10', onOpen: () => {} },
  argTypes: { asset: { control: 'select', options: ASSETS.map((a) => a.id), mapping: Object.fromEntries(ASSETS.map((a) => [a.id, a])) } },
  decorators: [(S) => <div style={{ width: 1240 }}><S /></div>],
};
export default meta;
type S = StoryObj<typeof AssetCard>;

export const Obligacje: S = {};
export const Lista: S = {
  render: () => (
    <div style={{ display: 'grid', gap: 16 }}>
      {ASSETS.map((a) => (
        <AssetCard key={a.id} asset={a} styleId="10" onOpen={() => {}} />
      ))}
    </div>
  ),
};

/** Gotówka: trzy kafelki (wolna, zablokowana, w drodze). Pusty kafelek zostaje z zerem, wyszarzony. */
export const Gotowka: S = {
  name: 'Gotówka',
  render: () => (
    <CashOverview cards={VIEWS['Łącznie'].cashCards} actions keepEmpty onOpenCash={() => {}} onAction={() => {}} onOpenTransit={() => {}} />
  ),
};
export const GotowkaEUR: S = {
  name: 'Gotówka — EUR (puste kafelki)',
  render: () => <CashOverview cards={VIEWS.EUR.cashCards} actions keepEmpty onOpenCash={() => {}} onAction={() => {}} />,
};
