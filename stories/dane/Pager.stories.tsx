import type { Meta, StoryObj } from '@storybook/react';
import { useState } from 'react';
import { Pager } from '../../src/components/Pager';

/**
 * **Pager** — stronicowanie długich tabel (Oferta: ~412 serii obligacji z GPW, ~1 084 funduszy).
 * Stoi w stopce karty tabeli: po lewej zakres („51–75 z 292 serii”), na środku numery stron
 * (pierwsza, ostatnia, sąsiedzi bieżącej, reszta jako „…”), po prawej liczba wierszy na stronie (25 / 50 / 100).
 * Zmiana filtrów, wyszukiwania lub sortowania wraca na pierwszą stronę. Przy jednej stronie pager znika.
 * Krótkie listy (struktura portfela, transakcje) zostają przy „Załaduj więcej”.
 */
const meta: Meta = { title: 'Dane/Pager', parameters: { layout: 'padded' } };
export default meta;
type S = StoryObj;

const Demo = ({ total, jednostka }: { total: number; jednostka: string }) => {
  const [p, setP] = useState(1);
  const [n, setN] = useState(25);
  return (
    <div className="corpCard" style={{ width: 900, paddingTop: 120 }}>
      <Pager total={total} page={p} perPage={n} onPage={setP} onPerPage={(v) => (setN(v), setP(1))} jednostka={jednostka} />
    </div>
  );
};

export const Obligacje: S = { name: 'Obligacje GPW (292 serie)', render: () => <Demo total={292} jednostka="serii" /> };
export const Fundusze: S = { name: 'Fundusze (1 084)', render: () => <Demo total={1084} jednostka="funduszy" /> };
