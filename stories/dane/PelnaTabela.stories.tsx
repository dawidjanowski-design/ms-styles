import type { Meta, StoryObj } from '@storybook/react';
import { useState } from 'react';
import { CorpFullTableV10 } from '../../src/components/CorpFullTableV10';
import { Pills } from '../../src/components/ui';
import { CURRENCIES, type Currency } from '../../src/data/currencies';

/**
 * Pełna tabela serii obligacji: sortowanie w nagłówkach, przełącznik Serie / Emitenci, wybór kolumn,
 * przeciąganie kolumn, eksport CSV / XLS / XML. Otwiera się na cały ekran; Esc zamyka.
 */
const meta: Meta<typeof CorpFullTableV10> = {
  title: 'Dane/Pełna tabela',
  component: CorpFullTableV10,
  parameters: { layout: 'fullscreen' },
  args: { open: true, flat: true, currency: 'Łącznie' },
  argTypes: { currency: { control: 'inline-radio', options: CURRENCIES } },
  render: (args) => {
    const [open, setOpen] = useState(true);
    const [cur, setCur] = useState<Currency>(args.currency);
    return (
      <div style={{ minHeight: '100vh', padding: 24 }}>
        <button type="button" className="btn" onClick={() => setOpen(true)}>Pełna tabela</button>
        <CorpFullTableV10
          {...args}
          open={open}
          currency={cur}
          onClose={() => setOpen(false)}
          onOpenIssuer={() => {}}
          onOpenSeries={() => {}}
          scope={<Pills items={CURRENCIES} value={cur} onChange={(v) => setCur(v as Currency)} />}
        />
      </div>
    );
  },
};
export default meta;
export const Serie: StoryObj<typeof CorpFullTableV10> = {};
