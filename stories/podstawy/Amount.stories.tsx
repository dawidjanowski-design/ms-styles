import type { Meta, StoryObj } from '@storybook/react';
import { Amount } from '../../src/components/ui';

/** Kwota: część całkowita animowana cyfra po cyfrze (Roll), grosze i waluta mniejsze i jaśniejsze. */
const meta: Meta<typeof Amount> = {
  title: 'Podstawy/Amount',
  component: Amount,
  args: { int: '4 218 640', dec: ',00 PLN' },
  argTypes: { className: { control: 'select', options: ['', 'acctValue__amount', 'acctCard__amount'] } },
};
export default meta;
type S = StoryObj<typeof Amount>;

export const Domyslna: S = { name: 'Domyślna' };
export const WKarcie: S = { name: 'W karcie rachunku', args: { int: '2 362 438', dec: ',00 PLN', className: 'acctCard__amount' } };
export const Euro: S = { args: { int: '124 238', dec: ',26 EUR' } };
export const Zero: S = { args: { int: '0', dec: ',00 PLN' } };
