import type { Meta, StoryObj } from '@storybook/react';
import { useState } from 'react';
import { EmptyCurrency } from '../../src/components/CorpBondsV10';
import { CashBox, trzyKafelki } from '../../src/components/AccountV10';
import { V10_ACCOUNT_DETAIL } from '../../src/data/accountV10';
import type { Currency } from '../../src/data/currencies';

/**
 * Pusty stan — trzy poziomy, zależnie od tego, co jest puste:
 *
 * - **Pusty ekran** — klient nie ma nic w danym widoku (np. obligacji w USD). Zamiast zer w metrykach i pustych wykresów
 *   jeden blok: znak waluty, tytuł „Brak …”, jedno zdanie, co się tu pojawi, akcja główna (zakup) i powrót do pełnego widoku.
 *   Pod spodem to, co klient ma gdzie indziej — skrót do tych widoków.
 * - **Brak wyników w tabeli** — filtry lub wyszukiwanie nic nie zwróciły. Jedno zdanie muted 13 px w miejscu wierszy;
 *   nagłówki tabeli i filtry zostają.
 * - **Pusty kafelek** — kafelek zostaje na miejscu z zerem i przygaszony (układ nie skacze między rachunkami), z notką „Brak …”.
 */
const meta: Meta = { title: 'Dane/Pusty stan', parameters: { layout: 'padded' } };
export default meta;
type S = StoryObj;

/** Obligacje korporacyjne w USD — klient ich nie ma (dane z ekranu Obligacji). */
export const PustyEkran: S = {
  name: 'Pusty ekran',
  render: () => {
    const [c, setC] = useState<Currency>('USD');
    return (
      <div style={{ maxWidth: 960 }}>
        <EmptyCurrency currency={c === 'Łącznie' ? 'USD' : c} onCurrencyChange={setC} />
      </div>
    );
  },
};

const KOLUMNY = ['Papier', 'Kurs odn.', 'Oprocentowanie', 'Wykup'];

/** Oferta, Obligacje notowane — wyszukiwanie nic nie zwróciło. Nagłówki zostają, w miejscu wierszy jedno zdanie. */
export const BrakWynikow: S = {
  name: 'Brak wyników w tabeli',
  render: () => (
    <div className="corpCard corpShell">
      <div className="corpShell__inner otScroll">
        <div className="otTable" style={{ ['--ot-cols' as string]: 'minmax(220px, 1fr) 120px 140px 120px 72px' }}>
          <div className="otRow otRow--head">
            {KOLUMNY.map((k, i) => (
              <span key={k} className={`otTh ${i ? 'is-num' : ''}`}>
                {k}
              </span>
            ))}
            <span />
          </div>
          <p className="corpNote otEmpty">Brak papierów spełniających filtry.</p>
        </div>
      </div>
      <div className="corpShell__foot">
        <div className="corpShell__row otFoot">
          <span className="corpNote">Kursy w % wartości nominalnej.</span>
          <span className="corpNote">0 z 412 serii</span>
        </div>
      </div>
    </div>
  ),
};

/** Rachunek IKE — jest tylko wolna gotówka; zablokowana i w drodze zostają na miejscu z zerem, przygaszone. */
export const PustyKafelek: S = {
  name: 'Pusty kafelek',
  render: () => (
    <div className="acctCashGrid">
      {trzyKafelki(V10_ACCOUNT_DETAIL.ike.cash).map((b) => (
        <CashBox box={b} key={b.label} />
      ))}
    </div>
  ),
};
