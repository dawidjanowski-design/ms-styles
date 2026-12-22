import type { Meta, StoryObj } from '@storybook/react';
import { useState } from 'react';
import { LoadMore, NA_STRONE } from '../../src/components/LoadMore';
import { CORP_SERIES } from '../../src/data/corpV10';
import { kwota } from '../../src/data/corpMath';

/**
 * „Załaduj więcej” — ostatni wiersz karty z tabelą lub listą. Pokazuje, ile wierszy jest jeszcze ukrytych;
 * po rozwinięciu „Zwiń”. Linia nad przyciskiem, tekst muted 13 px, hover: tło wiersza i tekst ink.
 *
 * Ile widać na start: Struktura w Obligacjach — 9 wierszy (wzorzec); transakcje na rachunku — 5.
 *
 * **Długie listy (Oferta: 412 serii GPW, 1 084 funduszy)** — bez stronicowania: każde kliknięcie dokleja kolejne
 * 25 wierszy pod spodem, a przycisk mówi, ile już widać („Załaduj więcej · 75 z 292 serii”). Po dojściu do końca „Zwiń”
 * wraca do pierwszych 25; zmiana filtrów, wyszukiwania lub sortowania też.
 * Licznik w stopce karty mówi, ile wierszy jest widocznych z ilu.
 */
const meta: Meta<typeof LoadMore> = { title: 'Dane/Załaduj więcej', component: LoadMore, parameters: { layout: 'padded' } };
export default meta;
type S = StoryObj<typeof LoadMore>;

export const WTabeli: S = {
  name: 'W tabeli',
  render: () => {
    const [wiecej, setWiecej] = useState(false);
    const lista = wiecej ? CORP_SERIES : CORP_SERIES.slice(0, NA_STRONE);
    return (
      <div className="corpCard corpShell" style={{ width: 720 }}>
        <div className="corpShell__inner">
          <div className="opsTable">
            {lista.map((s) => (
              <div className="opsRow" key={s.id} style={{ gridTemplateColumns: '1fr auto' }}>
                <span className="opsRow__name">
                  {s.issuer}
                  <span className="opsRow__sub">{s.name}</span>
                </span>
                <span className="is-num">{kwota(s.value, s.cur)}</span>
              </div>
            ))}
          </div>
          <LoadMore remaining={CORP_SERIES.length - NA_STRONE} expanded={wiecej} onToggle={() => setWiecej((v) => !v)} />
        </div>
        <div className="corpShell__foot">
          <div className="corpSection__foot corpShell__row">
            <span className="corpNote">
              {lista.length} z {CORP_SERIES.length} serii
            </span>
          </div>
        </div>
      </div>
    );
  },
};

export const Porcjami: S = {
  name: 'Porcjami po 25 (Oferta)',
  render: () => {
    const total = 292;
    const [ile, setIle] = useState(25);
    const wszystko = ile >= total;
    return (
      <div className="corpCard" style={{ width: 720 }}>
        <div className="corpShell__inner">
          <p className="corpNote" style={{ padding: '16px 20px', margin: 0 }}>Widać {Math.min(ile, total)} wierszy tabeli…</p>
          <LoadMore
            remaining={Math.min(25, total - ile)}
            expanded={wszystko}
            label={`Załaduj więcej · ${Math.min(ile, total)} z ${total} serii`}
            onToggle={() => setIle((n) => (wszystko ? 25 : n + 25))}
          />
        </div>
      </div>
    );
  },
};
