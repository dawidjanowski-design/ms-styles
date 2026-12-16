import type { Meta, StoryObj } from '@storybook/react';
import { IssuerMosaicV10 } from '../../src/components/IssuerMosaicV10';
import { IssuerDonutV10 } from '../../src/components/IssuerDonutV10';
import { CURRENCIES } from '../../src/data/currencies';

/** Struktura emitentów: mozaika (treemap) — wielkość kafelka = udział emitenta. Hover wyróżnia, klik otwiera emitenta. */
const meta: Meta<typeof IssuerMosaicV10> = {
  title: 'Wykresy/Struktura emitentów',
  component: IssuerMosaicV10,
  args: { currency: 'Łącznie', onOpenIssuer: () => {} },
  argTypes: { currency: { control: 'inline-radio', options: CURRENCIES } },
  decorators: [(S) => <div className="acctCard" style={{ maxWidth: 1240 }}><S /></div>],
};
export default meta;
type S = StoryObj<typeof IssuerMosaicV10>;

export const Mozaika: S = {};
export const Donut: S = { render: (a) => <IssuerDonutV10 currency={a.currency} onOpenIssuer={() => {}} /> };
