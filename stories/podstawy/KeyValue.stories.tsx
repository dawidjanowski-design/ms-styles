import type { Meta, StoryObj } from '@storybook/react';
import { KeyValue } from '../../src/components/ui';

/** Para etykieta — wartość w wierszu (karty, szuflady). */
const meta: Meta<typeof KeyValue> = {
  title: 'Podstawy/KeyValue',
  component: KeyValue,
  args: { label: 'Data wykupu', value: '28.11.2028', px: 0 },
  decorators: [(S) => <div className="acctCard" style={{ width: 360 }}><S /></div>],
};
export default meta;
export const Domyslny: StoryObj<typeof KeyValue> = { name: 'Domyślny' };
