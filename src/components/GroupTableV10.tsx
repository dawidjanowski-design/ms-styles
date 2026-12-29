/* Nr 13: tabela z grupami — wiersze grup (np. klasa aktywow, rachunek) rozwijane do pozycji
   (fundusze, nabycia), wiersz „Razem” w stopce karty. Uzywaja jej: Struktura portfela FIO
   (klasy -> fundusze) i ekran funduszu (rachunki -> nabycia).

   Kolumny: tytul (nazwa + szara linia), dowolna liczba kolumn parametrow, wartosc, wynik
   (procent + kwota pod spodem), strzalka. Szerokosci kolumn w `cols` (grid-template-columns).
   Na telefonie (RWD) wiersz to lista: tytul i wartosc w pierwszej linii, `meta` (skrot parametrow)
   i wynik w drugiej, `meta2` w trzeciej; kolumny parametrow sa schowane.
   Otwarte grupy steruje rodzic (`open`, `onToggle`) — „Rozwin wszystkie” zyje w naglowku sekcji. */

import type { CSSProperties, ReactNode } from 'react';
import { ChevronDown } from '../icons/Feather';

export type GroupRow = {
  key: string;
  title: ReactNode;
  sub?: ReactNode;
  /** kolumny parametrow, w kolejnosci naglowka */
  cells: ReactNode[];
  /** telefon: skrot parametrow w drugiej linii */
  meta?: ReactNode;
  /** telefon: trzecia linia (np. numer zlecenia) */
  meta2?: ReactNode;
  value: ReactNode;
  res?: { main: ReactNode; sub?: ReactNode };
  /** wiersz pozycji prowadzi dalej (np. ekran funduszu) */
  onOpen?: () => void;
};
export type GroupItem = GroupRow & { rows: GroupRow[] };

function Komorki({ r }: { r: GroupRow }) {
  return (
    <>
      {r.cells.map((c, i) => (
        <span className="fioGrp__cell" key={i}>
          {c}
        </span>
      ))}
      {r.meta !== undefined && <span className="fioGrp__meta">{r.meta}</span>}
      {r.meta2 !== undefined && <span className="fioGrp__meta fioGrp__meta--2">{r.meta2}</span>}
      <span className="fioGrp__val">{r.value}</span>
      <span className="fioGrp__res">
        {r.res?.main}
        {r.res?.sub !== undefined && <span className="fioGrp__sub">{r.res.sub}</span>}
      </span>
    </>
  );
}

export function GroupTableV10({
  head,
  groups,
  sum,
  open,
  onToggle,
  cols,
  className = '',
}: {
  /** naglowki: tytul, kolumny parametrow, wartosc, wynik */
  head: string[];
  groups: GroupItem[];
  sum?: GroupRow;
  open: string[];
  onToggle: (key: string) => void;
  /** grid-template-columns wiersza; domyslnie tytul + 2 parametry + wartosc + wynik + strzalka */
  cols?: string;
  className?: string;
}) {
  const style = cols ? ({ '--grp-cols': cols } as CSSProperties) : undefined;
  return (
    <div className={`corpCard corpShell fioGrp ${className}`.trim()} style={style}>
      <div className="corpShell__inner">
        <div className="fioGrp__row fioGrp__row--head">
          {head.map((h, i) => (
            <span className={`table__th ${i ? 'is-right' : ''}`.trim()} key={h}>
              {h}
            </span>
          ))}
          <span />
        </div>
        {groups.map((g) => {
          const jest = open.includes(g.key);
          return (
            <div className={`fioGrp__group${jest ? ' is-open' : ''}`} key={g.key}>
              <button type="button" className="fioGrp__row fioGrp__row--class" aria-expanded={jest} onClick={() => onToggle(g.key)}>
                <span className="fioGrp__title">
                  <span className="fioGrp__name">{g.title}</span>
                  {g.sub !== undefined && <span className="fioGrp__sub">{g.sub}</span>}
                </span>
                <Komorki r={g} />
                <span className="fioGrp__chev" aria-hidden="true">
                  <ChevronDown size={16} />
                </span>
              </button>
              {jest &&
                g.rows.map((r) => (
                  <div
                    className={`fioGrp__row fioGrp__row--fund ${r.onOpen ? 'is-link' : ''}`}
                    key={r.key}
                    role={r.onOpen ? 'link' : undefined}
                    tabIndex={r.onOpen ? 0 : undefined}
                    onClick={r.onOpen}
                    onKeyDown={r.onOpen && ((e) => e.key === 'Enter' && r.onOpen?.())}
                  >
                    <span className="fioGrp__title">
                      <span className="fioGrp__fund">{r.title}</span>
                      {r.sub !== undefined && <span className="fioGrp__sub">{r.sub}</span>}
                    </span>
                    <Komorki r={r} />
                    <span />
                  </div>
                ))}
            </div>
          );
        })}
      </div>
      {sum && (
        <div className="corpShell__foot">
          <div className="fioGrp__row fioGrp__row--sum">
            <span className="fioGrp__name">{sum.title}</span>
            <Komorki r={sum} />
            <span />
          </div>
        </div>
      )}
    </div>
  );
}
