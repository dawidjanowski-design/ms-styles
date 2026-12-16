import type { Meta, StoryObj } from '@storybook/react';
import { useState } from 'react';
import { Pills } from '../../src/components/ui';

/** Przełącznik segmentowy. Stoi nad sekcją, wyrównany do prawej — nigdy w karcie. Aktywny segment przesuwa się animacją. */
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
export const Wycena: S = { args: { items: ['Nominał', 'Wartość'], value: 'Nominał' } };
export const Zablokowany: S = { args: { locked: true } };
