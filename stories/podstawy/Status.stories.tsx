import type { Meta, StoryObj } from '@storybook/react';
import { OpStatus, OpType } from '../../src/components/OpsBitsV10';
import { TrendValue } from '../../src/components/Portfolio';

/** Statusy operacji i typ operacji z tabel „Operacje”. */
const meta: Meta<typeof OpStatus> = {
  title: 'Podstawy/Status',
  component: OpStatus,
  args: { status: 'Rozliczone' },
  argTypes: { status: { control: 'select', options: ['Rozliczone', 'W rozliczeniu', 'Środki zablokowane'] } },
};
export default meta;
type S = StoryObj<typeof OpStatus>;

export const Rozliczone: S = {};
export const WRozliczeniu: S = { name: 'W rozliczeniu', args: { status: 'W rozliczeniu' } };
export const Zablokowane: S = { args: { status: 'Środki zablokowane' } };
export const Wszystkie: S = {
  render: () => (
    <div style={{ display: 'flex', gap: 12 }}>
      <OpStatus status="Rozliczone" />
      <OpStatus status="W rozliczeniu" />
      <OpStatus status="Środki zablokowane" />
    </div>
  ),
};
/** Status z własnym tekstem (`tone` + `label`) i status-akcja (`onClick`) — np. okna wykupu FIZ. */
export const ZWlasnymTekstem: S = {
  name: 'Z własnym tekstem i akcją',
  render: () => (
    <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
      <OpStatus tone="pending" label="Otwarte do 15.12" onClick={() => {}} />
      <OpStatus tone="done" label="Złożone · 120 szt." />
      <span style={{ fontSize: 13, color: 'var(--muted)' }}>Jeszcze nieotwarte</span>
    </div>
  ),
};

export const TypOperacji: S = {
  name: 'Typ operacji',
  render: () => (
    <div style={{ display: 'grid', gap: 12 }}>
      <OpType type="Wypłata odsetek" />
      <OpType type="Zakup obligacji" negative />
    </div>
  ),
};
export const Trend: S = {
  render: () => (
    <div style={{ display: 'flex', gap: 24, fontSize: 16, fontWeight: 500 }}>
      <TrendValue value="+4,92%" on />
      <TrendValue value="−1,30%" on />
    </div>
  ),
};
