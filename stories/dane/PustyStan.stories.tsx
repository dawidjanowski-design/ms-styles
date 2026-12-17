import type { Meta, StoryObj } from '@storybook/react';
import { useState } from 'react';
import { EmptyCurrency } from '../../src/components/CorpBondsV10';
import { CashBox } from '../../src/components/AccountV10';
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

/** Oferta — filtry nic nie zwróciły. */
export const BrakWynikow: S = {
  name: 'Brak wyników w tabeli',
  render: () => (
    <div className="corpCard corpShell" style={{ width: 720 }}>
      <div className="corpShell__inner">
        <p className="corpNote otEmpty">Brak papierów spełniających filtry.</p>
      </div>
      <div className="corpShell__foot">
        <div className="corpSection__foot corpShell__row">
          <span className="corpNote">0 z 412 serii</span>
        </div>
      </div>
    </div>
  ),
};

/** Rachunek bez blokad — kafelek z zerem, przygaszony. */
export const PustyKafelek: S = {
  name: 'Pusty kafelek',
  render: () => (
    <div className="acctCashGrid" style={{ width: 360 }}>
      <CashBox
        box={{
          label: 'Gotówka zablokowana',
          amount: '0',
          decimals: ',00 PLN',
          currencies: [
            { cur: 'PLN', amount: '—' },
            { cur: 'EUR', amount: '—' },
            { cur: 'USD', amount: '—' },
          ],
          note: 'Brak blokad na rachunku',
        }}
      />
    </div>
  ),
};
