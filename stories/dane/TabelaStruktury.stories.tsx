import type { Meta, StoryObj } from '@storybook/react';
import type { ReactNode } from 'react';

/**
 * Tabela struktury portfela na karcie klasy aktywów (sekcja „Struktura portfela”).
 * Kolumny: pozycja (nazwa + szara linia z kodem, liczbą sztuk, rachunkiem), dwie kolumny parametrów,
 * wartość, strzałka (gdy wiersz prowadzi dalej). Stopka: liczba pozycji i suma.
 *
 * Komórka parametru ma jedną linię (obligacje: oprocentowanie, wykup) albo dwie — `seriesRow__cell--stack`
 * z `seriesRow__cellSub` (fundusze: wycena certyfikatu + data wyceny, najbliższy wykup + częstotliwość).
 */
const meta: Meta = { title: 'Dane/Tabela struktury', parameters: { layout: 'padded' } };
export default meta;
type S = StoryObj;

const Karta = ({ head, foot, children }: { head: string[]; foot: [string, string]; children: ReactNode }) => (
  <div style={{ maxWidth: 1100 }}>
    <div className="corpCard corpShell strV13">
      <div className="corpShell__inner">
        <div className="seriesTable">
          <div className="seriesRow seriesRow--head">
            <span className="table__th">{head[0]}</span>
            <span className="table__th is-right">{head[1]}</span>
            <span className="table__th is-right">{head[2]}</span>
            <span className="table__th is-right">{head[3]}</span>
            <span />
          </div>
          {children}
        </div>
      </div>
      <div className="corpShell__foot">
        <div className="corpShell__row strV13__foot">
          <span className="corpNote">{foot[0]}</span>
          <span className="corpNote strV13__sum strV13__sum--value">
            Suma <strong>{foot[1]}</strong>
          </span>
        </div>
      </div>
    </div>
  </div>
);

export const Obligacje: S = {
  name: 'Obligacje — komórki w jednej linii',
  render: () => (
    <Karta head={['Seria', 'Oprocentowanie', 'Wykup', 'Wartość nominalna']} foot={['2 serie', '310 000,00 PLN']}>
      {[
        ['Skarb Państwa', 'DS1033 · 180 szt. · PLN', 'stałe · 6,00%', '25.10.2033', '180 000,00 PLN'],
        ['Skarb Państwa', 'WZ1131 · 130 szt. · PLN', 'WIBOR 6M + 0,00 · 3,98%', '25.11.2031', '130 000,00 PLN'],
      ].map((r) => (
        <div className="seriesRow is-static" key={r[1]}>
          <span className="seriesRow__titleBlock">
            <span className="seriesRow__name">{r[0]}</span>
            <span className="seriesRow__sub">{r[1]}</span>
          </span>
          <span className="seriesRow__cell">{r[2]}</span>
          <span className="seriesRow__cell">{r[3]}</span>
          <span className="seriesRow__value">{r[4]}</span>
          <span className="seriesRow__chev" aria-hidden="true" />
        </div>
      ))}
    </Karta>
  ),
};

export const Fundusze: S = {
  name: 'Fundusze — komórki z drugą linią',
  render: () => (
    <Karta head={['Fundusz', 'Wycena certyfikatu', 'Najbliższy wykup', 'Wartość bieżąca']} foot={['2 fundusze · 220 certyfikatów', '271 864,00 PLN']}>
      {[
        ['Fundusz Obligacji Korporacyjnych FIZ', 'seria B · 120 szt. · Główny', '1 432,20 PLN', '30.09.2026', '31.12.2026', 'co kwartał', '171 864,00 PLN'],
        ['Fundusz Obligacji Korporacyjnych II FIZ', 'seria A · 100 szt. · Główny', '1 000,00 PLN', '30.09.2026', '31.12.2026', 'co kwartał', '100 000,00 PLN'],
      ].map((r) => (
        <div className="seriesRow is-static" key={r[0]}>
          <span className="seriesRow__titleBlock">
            <span className="seriesRow__name">{r[0]}</span>
            <span className="seriesRow__sub">{r[1]}</span>
          </span>
          <span className="seriesRow__cell seriesRow__cell--stack">
            {r[2]}
            <span className="seriesRow__cellSub">{r[3]}</span>
          </span>
          <span className="seriesRow__cell seriesRow__cell--stack">
            {r[4]}
            <span className="seriesRow__cellSub">{r[5]}</span>
          </span>
          <span className="seriesRow__value">{r[6]}</span>
          <span className="seriesRow__chev" aria-hidden="true" />
        </div>
      ))}
    </Karta>
  ),
};
