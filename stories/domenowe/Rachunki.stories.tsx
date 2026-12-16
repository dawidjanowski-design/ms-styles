import type { Meta, StoryObj } from '@storybook/react';
import { V10AccountCard, V10AddTile } from '../../src/components/Portfolio';
import { V10_ACCOUNT_GROUPS } from '../../src/data/portfolio';

const ALL = V10_ACCOUNT_GROUPS.flatMap((g) => g.accounts);
const byId = (id: string) => ALL.find((a) => a.id === id) ?? ALL[0];

/** Karta rachunku: nazwa, numer, kwota, pozycje według klas (hover wyróżnia, klik otwiera), opcjonalny limit wpłat. */
const meta: Meta<typeof V10AccountCard> = {
  title: 'Domenowe/Karta rachunku',
  component: V10AccountCard,
  args: { account: byId('glowny'), styleId: '10', onOpen: () => {}, onOpenPosition: () => {} },
  argTypes: { account: { control: 'select', options: ALL.map((a) => a.id), mapping: Object.fromEntries(ALL.map((a) => [a.id, a])) } },
  decorators: [(S) => <div style={{ width: 400 }}><S /></div>],
};
export default meta;
type S = StoryObj<typeof V10AccountCard>;

export const Glowny: S = { name: 'Główny' };
export const ZLimitem: S = { name: 'Z limitem (IKE)', args: { account: byId('ike') } };
export const AssetManagement: S = { args: { account: byId('am-konserwatywna') } };
export const BezLinku: S = { name: 'Bez linku', args: { onOpen: undefined } };
export const Siatka: S = {
  render: () => (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 24, width: 1240 }}>
      {V10_ACCOUNT_GROUPS[0].accounts.map((a) => (
        <V10AccountCard key={a.id} account={a} styleId="10" onOpen={() => {}} onOpenPosition={() => {}} />
      ))}
      <V10AddTile title="Dodaj rachunek" sub="maklerski, IKE, IKZE lub OKI" />
    </div>
  ),
  decorators: [],
};
export const DodajRachunek: S = { name: 'Dodaj rachunek', render: () => <V10AddTile title="Dodaj rachunek" sub="maklerski, IKE, IKZE lub OKI" /> };
