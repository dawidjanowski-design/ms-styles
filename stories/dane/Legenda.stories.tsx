import type { Meta, StoryObj } from '@storybook/react';
import { useState } from 'react';
import { LegendRow, META, nameOf, paletteOf } from '../../src/components/Portfolio';
import { V10_ALLOCATION } from '../../src/data/portfolio';

/** Wiersz legendy alokacji: kropka klasy, nazwa, udział, kwota. Hover wyróżnia klasę na wykresie, klik otwiera ekran klasy. */
const meta: Meta = { title: 'Dane/Legenda alokacji' };
export default meta;

export const Lista: StoryObj = {
  render: () => {
    const [hot, setHot] = useState<string | null>(null);
    return (
      <div className="acctCard" style={{ width: 420 }}>
        {V10_ALLOCATION.map((r) => (
          <LegendRow
            key={r.id}
            id={r.id}
            color={META[r.id].colors[paletteOf('10')].legend}
            name={nameOf(r.id, '10')}
            share={`${r.share.toFixed(1).replace('.', ',')}%`}
            value={r.value}
            hot={hot}
            setHot={setHot}
            onOpen={() => {}}
          />
        ))}
      </div>
    );
  },
};
