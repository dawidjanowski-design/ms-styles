import type { Meta, StoryObj } from '@storybook/react';
import { useState } from 'react';
import { DropdownV10 } from '../../src/components/DropdownV10';
import { AccountFilterV10, type AccountOption } from '../../src/components/AccountFilterV10';
import { DateRangeV10 } from '../../src/components/DateRangeV10';

/** Lista wyboru — pojedynczy wybór. */
const meta: Meta<typeof DropdownV10> = {
  title: 'Podstawy/Dropdown',
  component: DropdownV10,
  args: { label: 'Typ', options: ['Wszystkie', 'Wypłata odsetek', 'Zakup', 'Wykup'], value: 'Wszystkie' },
  render: (args) => {
    const [v, setV] = useState(args.value);
    return (
      <div style={{ minHeight: 260 }}>
        <DropdownV10 {...args} value={v} onChange={setV} />
      </div>
    );
  },
};
export default meta;
type S = StoryObj<typeof DropdownV10>;

export const Pojedynczy: S = {};

const KONTA: AccountOption[] = [
  { id: 'glowny', name: 'Rachunek Główny', number: '00-00-006858', meta: '6 serii' },
  { id: 'oki', name: 'OKI', number: '00-00-006859', meta: '2 serie' },
  { id: 'ike', name: 'IKE', number: '00-00-007120', meta: '2 serie' },
  { id: 'emisje', name: 'Rachunek emisji', number: '00-00-006860', meta: '1 seria' },
];

/** Filtr rachunków — wielokrotny wybor z licznikiem. */
export const FiltrRachunkow: S = {
  name: 'Filtr rachunków',
  render: () => {
    const [v, setV] = useState(KONTA.map((k) => k.id));
    return (
      <div style={{ minHeight: 340 }}>
        <AccountFilterV10 options={KONTA} value={v} onChange={setV} />
      </div>
    );
  },
};

export const ZakresDat: S = {
  name: 'Zakres dat',
  render: () => (
    <div style={{ minHeight: 460 }}>
      <DateRangeV10 today={new Date(2026, 10, 20)} />
    </div>
  ),
};

/* Historia operacji — zakresy wstecz od dnia stanu, dni po nim i przed
   poczatkiem historii nieaktywne. */
export const ZakresDatWstecz: S = {
  name: 'Zakres dat — historia',
  render: () => (
    <div style={{ minHeight: 460 }}>
      <DateRangeV10 today={new Date(2026, 10, 20)} wstecz start={new Date(2019, 0, 2)} />
    </div>
  ),
};
