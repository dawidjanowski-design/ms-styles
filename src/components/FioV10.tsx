/* Fundusze Inwestycyjne Otwarte (nr 13) — ekran klasy wg wzorca Obligacji korporacyjnych
   (wireframe B06 w Figmie). Zamiast serii: fundusze i jednostki uczestnictwa (wycena
   codzienna), zamiast odsetek: zmiana wyceny, bez okien wykupu (odkupienie w kazdy dzien
   wyceny). */

import { createContext, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { useMenuAlign } from './menuAlign';
import { Check, ChevronDown, ChevronRight, Download, Maximize2 } from '../icons/Feather';
import { FundsFullTable, type FullCol } from './FundsFullTableV10';
import { Amount, Pills } from './ui';
import { Breadcrumbs } from './Breadcrumbs';
import { AccountFilterV10, type AccountOption } from './AccountFilterV10';
import { DropdownV10 } from './DropdownV10';
import { useScreenBarV10 } from './ScreenBarV10';
import { ClassSwitch } from './CorpBondsV10';
import { FundAnalysisV10, type FundPeriod, type FundZakres } from './FundAnalysisV10';
import { OpStatus, OpType } from './OpsBitsV10';
import { useOpsNav } from './opsNav';
import { Modal } from './Modal';
import { PickSelect } from './ChoiceV10';
import { AmountInput } from './Inputs';
import { parseZl, zl } from './kwota';
import { CURRENCIES, type Currency } from '../data/currencies';
import { FIO_CLOSED, FIO_FUNDS, FIO_GAIN_12M, FIO_GAIN_2025, FIO_IRR_HELD, FIO_IRR_KROTKIE, FIO_IRR_SINCE_START, FIO_IRR_SPRZEDANE, FIO_IRR_WALUTY, FIO_KONTA, FIO_KURS, FIO_REALIZED, FIO_OPS, FIO_ORDERS, FIO_PRICE_DATE, FIO_RESULT, FIO_SUMMARY, FIO_KLASY, fioSriSrednie, fioUnits, fioValue, fioWaluta, type FioFund, type FioOrder } from '../data/fioV10';

/* Zlecenia zlozone w tej sesji + te z danych — wspolne dla podsumowania i sekcji zlecen. */
const ZleceniaCtx = createContext<FioOrder[]>(FIO_ORDERS);

const TITLE = 'Fundusze Inwestycyjne Otwarte';
const pln = (v: number) => `${zl(v)} PLN`;
const plnZnak = (v: number) => `${v > 0 ? '+' : v < 0 ? '−' : ''}${zl(Math.abs(v))} PLN`;
const jedn = (v: number) => `${v.toFixed(3).replace('.', ',').replace(/\B(?=(\d{3})+(?!\d))/g, ' ')} j.`;
const NA_START = 5;
const klucz = (d: string) => d.split('.').reverse().join('');
const funduszeOdm = (n: number) => `${n} ${n === 1 ? 'fundusz' : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 10 || n % 100 >= 20) ? 'fundusze' : 'funduszy'}`;


/* Widok waluty: Lacznie sumuje wszystko w PLN; PLN i USD pokazuja tylko fundusze w tej walucie,
   kwoty w tej walucie (dane w PLN, USD przeliczane kursem z dnia wyceny). */
type Widok = {
  waluta: Currency;
  funds: FioFund[];
  wartosc: number;
  wynik12m: number;
  rachunki: Set<string>;
  kw: (v: number) => string;
  kwZnak: (v: number) => string;
};
const widok = (waluta: Currency): Widok => {
  const funds = waluta === 'Łącznie' ? FIO_FUNDS : FIO_FUNDS.filter((f) => fioWaluta(f) === waluta);
  const kurs = waluta === 'USD' ? FIO_KURS.USD : 1;
  const jedn = waluta === 'USD' ? 'USD' : 'PLN';
  return {
    waluta,
    funds,
    wartosc: funds.reduce((a, f) => a + fioValue(f), 0),
    wynik12m: funds.reduce((a, f) => a + f.result12m, 0),
    rachunki: new Set(funds.flatMap((f) => f.accounts.map((a) => a.name))),
    kw: (v) => `${zl(v / kurs)} ${jedn}`,
    kwZnak: (v) => `${v > 0 ? '+' : v < 0 ? '−' : ''}${zl(Math.abs(v) / kurs)} ${jedn}`,
  };
};
const WidokCtx = createContext<Widok>(widok('Łącznie'));
const WALUTA_NAZWA: Record<string, string> = { PLN: 'złotych', EUR: 'euro', USD: 'dolarach' };

/* Analiza: 12M z FIO_RESULT; 24M i Od poczatku (pierwsze jednostki w I 2025) skladane
   z miesiecy — zmiana wyceny + zrealizowany przy odkupieniach. */
function okresFio(range: string, mies: { label: string; value: number }[], irr: string, posiadane = false, zOdkupieniem = true): FundPeriod {
  const zmiana = mies.reduce((a, m) => a + m.value, 0);
  const zreal = posiadane || !zOdkupieniem ? 0 : FIO_REALIZED;
  return {
    range,
    months: mies.map((m) => m.label),
    series: [{ name: 'Zmiana wyceny', values: mies.map((m) => m.value) }],
    value: plnZnak(zmiana),
    irr,
    result: plnZnak(zmiana + zreal),
    resultSub: posiadane ? 'posiadane jednostki, bez odkupionych' : 'fundusze w portfelu i sprzedane',
    parts: posiadane
      ? [{ label: 'Zmiana wyceny jednostek', value: plnZnak(zmiana) }]
      : [
          { label: 'Bieżący — fundusze w portfelu', value: plnZnak(zmiana) },
          { label: 'Zrealizowany — fundusze sprzedane', value: zreal ? plnZnak(zreal) : 'brak sprzedaży w okresie' },
        ],
  };
}
const M24 = [{ label: 'XII 2024', value: 0 }, ...FIO_GAIN_2025, ...FIO_GAIN_12M];
const MSTART = [...FIO_GAIN_2025, ...FIO_GAIN_12M];
/* Krotkie okresy z ostatnich miesiecy; odkupienie Skarbiec Konserwatywny 18.06.2026 wpada w 6M i YTD. */
const OST = (n: number) => FIO_GAIN_12M.slice(-n);
const YTD = FIO_GAIN_12M.filter((m) => m.label.endsWith('2026'));
const krotkie = (posiadane: boolean) => {
  const irr = FIO_IRR_KROTKIE[posiadane ? 'posiadane' : 'wszystkie'];
  return {
    '1M': okresFio('XI 2026', OST(1), irr['1M'], posiadane, false),
    '3M': okresFio('IX – XI 2026', OST(3), irr['3M'], posiadane, false),
    '6M': okresFio('VI – XI 2026', OST(6), irr['6M'], posiadane),
    YTD: okresFio('I – XI 2026', YTD, irr.YTD, posiadane),
  };
};
export const FIO_ANALIZA: Record<FundZakres, Record<string, FundPeriod>> = {
  'Wszystkie pozycje': {
    ...krotkie(false),
    '12M': okresFio('XII 2025 – XI 2026', FIO_GAIN_12M, FIO_RESULT.irr),
    '24M': okresFio('XII 2024 – XI 2026', M24, FIO_IRR_SINCE_START),
    'Od początku': okresFio('I 2025 – XI 2026', MSTART, FIO_IRR_SINCE_START),
  },
  'Aktualnie posiadane': {
    ...krotkie(true),
    '12M': okresFio('XII 2025 – XI 2026', FIO_GAIN_12M, FIO_IRR_HELD['12M'], true),
    '24M': okresFio('XII 2024 – XI 2026', M24, FIO_IRR_HELD['dłużej'], true),
    'Od początku': okresFio('I 2025 – XI 2026', MSTART, FIO_IRR_HELD['dłużej'], true),
  },
};

/* Stopa zwrotu rozdzielona (T. Milkos, 28.12.2026): biezaca na funduszach w portfelu i historyczna
   na funduszach sprzedanych, obok laczna. Biezaca = stopa posiadanych jednostek z tego samego okresu. */
for (const [k, w] of Object.entries(FIO_ANALIZA['Wszystkie pozycje'])) {
  const sprzedane = w.parts[1]?.value !== 'brak sprzedaży w okresie';
  w.irrParts = [
    { label: 'Bieżąca — fundusze w portfelu', value: FIO_ANALIZA['Aktualnie posiadane'][k].irr },
    { label: 'Historyczna — fundusze sprzedane', value: sprzedane ? FIO_IRR_SPRZEDANE : 'brak sprzedaży w okresie' },
  ];
}

function Summary() {
  const v = useContext(WidokCtx);
  const { wartosc, wynik12m, rachunki } = v;
  const lacznie = v.waluta === 'Łącznie';
  const [calosc, dec] = v.kw(wartosc).split(',');
  /* Odkupiony Skarbiec Konserwatywny byl w PLN — jego zrealizowany wynik wchodzi do Lacznie i PLN. */
  const zreal = v.waluta === 'USD' ? 0 : FIO_REALIZED;
  const stats = [
    { label: 'Wynik 12M', value: lacznie ? FIO_RESULT.value : v.kwZnak(wynik12m + zreal), sub: zreal ? 'wycena i odkupienia' : 'zmiana wyceny jednostek' },
    { label: 'Stopa zwrotu 12M (IRR)', value: lacznie ? FIO_RESULT.irr : FIO_IRR_WALUTY[v.waluta as 'PLN' | 'USD'], sub: 'ostatnie 12 miesięcy' },
    { label: 'Zmiana wyceny 12M', value: v.kwZnak(wynik12m), sub: 'posiadane jednostki' },
    { label: 'Średnie ryzyko', value: `${fioSriSrednie(v.funds).toFixed(1).replace('.', ',')} / 7`, sub: 'SRI funduszy, ważone wartością' },
  ];
  /* Dywidendy tylko, gdy klient ma fundusz, ktory je wyplaca: suma wyplaconych 12M i najblizsza. */
  const dyw = v.funds.filter((f) => f.dywidendy);
  if (dyw.length > 0) {
    const suma = dyw.reduce((a, f) => a + (f.dywidendy?.wyplacone ?? []).reduce((t, x) => t + x.kwota, 0), 0);
    const najbl = dyw.map((f) => f.dywidendy?.najblizsza).filter(Boolean).sort((a, b) => klucz(a!).localeCompare(klucz(b!)))[0];
    stats.push({ label: 'Dywidendy 12M', value: v.kwZnak(suma), sub: najbl ? `najbliższa ${najbl}` : 'wypłacone na rachunek' });
  }
  return (
    <section className="resultCard">
      <div className="resultCard__lead">
        <span className="resultCard__caption">Wartość bieżąca</span>
        <div className="resultCard__amountRow">
          <Amount int={calosc} dec={`,${dec}`} className="resultCard__amount" />
        </div>
        <span className="resultCard__note resultCard__note--left">
          {lacznie ? FIO_SUMMARY.share : `wszystkie fundusze w ${WALUTA_NAZWA[v.waluta]}`}
        </span>
      </div>
      <div className="divider" />
      <div className={`resultCard__stats ${stats.length > 4 ? 'resultCard__stats--5' : ''}`}>
        {stats.map((m) => (
          <div className="resultStat" key={m.label}>
            <span className="resultStat__label">{m.label}</span>
            <span className="resultStat__value">{m.value}</span>
            <span className="resultStat__sub">{m.sub}</span>
          </div>
        ))}
      </div>
      <div className="divider" />
      <div className="corpCounters">
        <span className="corpCounter">
          Fundusze<strong>{v.funds.length}</strong>
        </span>
        <span className="corpCounter">
          TFI<strong>{new Set(v.funds.map((f) => f.tfi)).size}</strong>
        </span>
        <span className="corpCounter">
          Rachunki<strong>{rachunki.size}</strong>
        </span>
        <span className="corpCounter">
          Zlecenia w realizacji<strong>{useContext(ZleceniaCtx).length}</strong>
        </span>
      </div>
    </section>
  );
}

/* Ekspozycja: udzial klas aktywow (akcyjne, mieszane, dluzne) albo poziomow ryzyka SRI w wartosci
   funduszy — szybki rzut na ryzyko portfela, gdy funduszy jest kilka albo kilkanascie (rozmowa
   z T. Milkosiem 28.12.2026). Przelacznik Klasy / Ryzyko w naglowku sekcji. */
function Exposure() {
  const v = useContext(WidokCtx);
  const { wartosc } = v;
  const [widok, setWidok] = useState('Klasy');
  const ryzyko = widok === 'Ryzyko';
  const grupy = ryzyko
    ? [...new Set(v.funds.map((f) => f.sri))].sort((a, b) => a - b).map((r) => ({ k: `SRI ${r}`, fs: v.funds.filter((f) => f.sri === r) }))
    : FIO_KLASY.map((k) => ({ k: k as string, fs: v.funds.filter((f) => f.klasa === k) })).filter((x) => x.fs.length > 0);
  const wiersze = grupy.map((g) => ({ k: g.k, n: g.fs.length, value: g.fs.reduce((a, f) => a + fioValue(f), 0) }));
  return (
    <section className="corpSection">
      <div className="corpSection__head">
        <div className="corpSection__text">
          <h2 className="sectionTitle">Ekspozycja portfela</h2>
          <span className="corpNote">
            {ryzyko ? `według ryzyka SRI · średnio ${fioSriSrednie(v.funds).toFixed(1).replace('.', ',')} / 7` : 'według klasy aktywów'}
          </span>
        </div>
        <div className="corpSection__actions">
          <Pills items={['Klasy', 'Ryzyko']} value={widok} onChange={setWidok} />
        </div>
      </div>
      <div className="corpCard fioExp">
        <div className="amExp">
          {wiersze.map((x) => (
            <div className="amExp__row" key={x.k}>
              <span className="amExp__name">
                {x.k}
                <span className="fioExp__sub">{funduszeOdm(x.n)}</span>
              </span>
              <span className="amExp__val">{v.kw(x.value)}</span>
              <span className="amExp__pct">{pct1((x.value / wartosc) * 100)}</span>
              <span className="amExp__bar">
                <span style={{ width: `${(x.value / wartosc) * 100}%` }} />
              </span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* Pelna tabela FIO: wszystkie kolumny funduszu, sortowanie, wybor kolumn, eksport. */
const pct1 = (v: number) => `${v.toFixed(1).replace('.', ',')}%`;
const fullCols = (v: Widok): FullCol<FioFund>[] => [
  { id: 'name', label: 'Fundusz', w: 'minmax(260px, 1fr)', get: (f) => f.name, show: (f) => f.name, sub: (f) => f.umbrella },
  { id: 'klasa', label: 'Klasa', w: '100px', get: (f) => f.klasa, show: (f) => f.klasa },
  { id: 'sri', label: 'Ryzyko', num: true, w: '80px', get: (f) => f.sri, show: (f) => `SRI ${f.sri}` },
  { id: 'tfi', label: 'TFI', w: '190px', get: (f) => f.tfi, show: (f) => f.tfi },
  { id: 'units', label: 'Jednostki', num: true, w: '130px', get: fioUnits, show: (f) => jedn(fioUnits(f)) },
  { id: 'price', label: 'Wycena jednostki', num: true, w: '150px', get: (f) => f.price, show: (f) => `${zl(f.price / FIO_KURS[fioWaluta(f)])} ${fioWaluta(f)}`, sub: () => FIO_PRICE_DATE },
  { id: 'value', label: 'Wartość bieżąca', num: true, w: '150px', get: fioValue, show: (f) => v.kw(fioValue(f)) },
  { id: 'result', label: 'Wynik 12M', num: true, w: '150px', get: (f) => f.result12m, show: (f) => v.kwZnak(f.result12m) },
  { id: 'accounts', label: 'Rachunki', w: '140px', get: (f) => f.accounts.map((a) => a.name).join(', '), show: (f) => f.accounts.map((a) => a.name).join(', ') },
  { id: 'share', label: 'Udział', num: true, w: '72px', get: fioValue, show: (f) => pct1((fioValue(f) / v.wartosc) * 100) },
];

/* Struktura portfela pogrupowana wg klasy aktywow (akcyjne, mieszane, dluzne) — wiersz klasy
   rozwija fundusze. Kolumny jak w systemie eksperta (T. Milkos, 28.12.2026): ryzyko SRI, udzial,
   wartosc, wynik 12M w % i PLN. Jednostki i wycena jednostki zostaja w Pelnej tabeli. */
const procZnak = (wyn: number, wart: number) => {
  const baza = wart - wyn;
  const v = baza > 0 ? (wyn / baza) * 100 : 0;
  return `${v > 0 ? '+' : v < 0 ? '−' : ''}${pct1(Math.abs(v))}`;
};
const sri1 = (v: number) => `SRI ${Number.isInteger(v) ? v : v.toFixed(1).replace('.', ',')}`;

function Structure({ scope, onOpenFund }: { scope: ReactNode; onOpenFund?: (id: string) => void }) {
  const v = useContext(WidokCtx);
  const { wartosc, wynik12m, rachunki } = v;
  const [full, setFull] = useState(false);
  const opis = `${funduszeOdm(v.funds.length)} · ${rachunki.size} rachunki`;
  const grupy = FIO_KLASY.map((k) => {
    const fs = v.funds.filter((f) => f.klasa === k).sort((x, y) => fioValue(y) - fioValue(x));
    return { k, fs, value: fs.reduce((t, f) => t + fioValue(f), 0), wynik: fs.reduce((t, f) => t + f.result12m, 0) };
  }).filter((g) => g.fs.length > 0);
  const [otwarte, setOtwarte] = useState<string[]>([]);
  const wszystkie = otwarte.length === grupy.length;
  const przelacz = (k: string) => setOtwarte((o) => (o.includes(k) ? o.filter((x) => x !== k) : [...o, k]));
  return (
    <section className="corpSection">
      <FundsFullTable
        open={full}
        onClose={() => setFull(false)}
        scope={scope}
        sub={`${TITLE} · ${opis}`}
        rows={v.funds}
        cols={fullCols(v)}
        razem={{ klasa: '—', sri: sri1(fioSriSrednie(v.funds)), tfi: '—', units: '—', price: '—', value: v.kw(wartosc), result: v.kwZnak(wynik12m), accounts: [...rachunki].join(', '), share: '100,0%' }}
        razemSub={opis}
        file="struktura-fio"
      />
      <div className="corpSection__head">
        <div className="corpSection__text">
          <h2 className="sectionTitle">Struktura portfela</h2>
          <span className="corpNote">według klasy aktywów</span>
        </div>
        <div className="corpSection__actions">
          <button type="button" className="btn" onClick={() => setOtwarte(wszystkie ? [] : grupy.map((g) => g.k))}>
            {wszystkie ? 'Zwiń wszystkie' : 'Rozwiń wszystkie'}
          </button>
          <button type="button" className="btn" onClick={() => setFull(true)}>
            <Maximize2 size={14} />
            Pełna tabela
          </button>
        </div>
      </div>
      <div className="corpCard corpShell fioGrp">
        <div className="corpShell__inner">
          <div className="fioGrp__row fioGrp__row--head">
            <span className="table__th">Klasa / fundusz</span>
            <span className="table__th is-right">Ryzyko</span>
            <span className="table__th is-right">Udział</span>
            <span className="table__th is-right">Wartość bieżąca</span>
            <span className="table__th is-right">Wynik 12M</span>
            <span />
          </div>
          {grupy.map((g) => {
            const open = otwarte.includes(g.k);
            return (
              <div className={`fioGrp__group${open ? ' is-open' : ''}`} key={g.k}>
                <button type="button" className="fioGrp__row fioGrp__row--class" aria-expanded={open} onClick={() => przelacz(g.k)}>
                  <span className="fioGrp__title">
                    <span className="fioGrp__name">{g.k}</span>
                    <span className="fioGrp__sub">{funduszeOdm(g.fs.length)}</span>
                  </span>
                  <span className="fioGrp__cell">{sri1(Math.round(fioSriSrednie(g.fs) * 10) / 10)}</span>
                  <span className="fioGrp__cell">{pct1((g.value / wartosc) * 100)}</span>
                  <span className="fioGrp__meta">{`${funduszeOdm(g.fs.length)} · ${sri1(Math.round(fioSriSrednie(g.fs) * 10) / 10)} · ${pct1((g.value / wartosc) * 100)}`}</span>
                  <span className="fioGrp__val">{v.kw(g.value)}</span>
                  <span className="fioGrp__res">
                    {procZnak(g.wynik, g.value)}
                    <span className="fioGrp__sub">{v.kwZnak(g.wynik)}</span>
                  </span>
                  <span className="fioGrp__chev" aria-hidden="true">
                    <ChevronDown size={16} />
                  </span>
                </button>
                {open &&
                  g.fs.map((f: FioFund) => (
                    <div
                      className={`fioGrp__row fioGrp__row--fund ${onOpenFund ? 'is-link' : ''}`}
                      key={f.id}
                      role={onOpenFund ? 'link' : undefined}
                      tabIndex={onOpenFund ? 0 : undefined}
                      onClick={onOpenFund && (() => onOpenFund(f.id))}
                      onKeyDown={onOpenFund && ((e) => e.key === 'Enter' && onOpenFund(f.id))}
                    >
                      <span className="fioGrp__title">
                        <span className="fioGrp__fund">{f.name}</span>
                        <span className="fioGrp__sub">
                          {f.tfi} · {f.accounts.map((x) => x.name).join(', ')}
                        </span>
                      </span>
                      <span className="fioGrp__cell">{sri1(f.sri)}</span>
                      <span className="fioGrp__cell">{pct1((fioValue(f) / wartosc) * 100)}</span>
                      <span className="fioGrp__meta">{`${sri1(f.sri)} · ${pct1((fioValue(f) / wartosc) * 100)}`}</span>
                      <span className="fioGrp__val">{v.kw(fioValue(f))}</span>
                      <span className="fioGrp__res">
                        {procZnak(f.result12m, fioValue(f))}
                        <span className="fioGrp__sub">{v.kwZnak(f.result12m)}</span>
                      </span>
                      <span />
                    </div>
                  ))}
              </div>
            );
          })}
        </div>
        <div className="corpShell__foot">
          <div className="fioGrp__row fioGrp__row--sum">
            <span className="fioGrp__name">Razem</span>
            <span className="fioGrp__cell">{sri1(Math.round(fioSriSrednie(v.funds) * 10) / 10)}</span>
            <span className="fioGrp__cell">100,0%</span>
            <span className="fioGrp__meta">{`${sri1(Math.round(fioSriSrednie(v.funds) * 10) / 10)} · 100,0%`}</span>
            <span className="fioGrp__val">{v.kw(wartosc)}</span>
            <span className="fioGrp__res">
              {procZnak(wynik12m, wartosc)}
              <span className="fioGrp__sub">{v.kwZnak(wynik12m)}</span>
            </span>
            <span />
          </div>
        </div>
      </div>
    </section>
  );
}

/* Zlecenia nabycia i odkupienia zlozone, a jeszcze nie wycenione — jednostki fundusz
   przydziela po najblizszym dniu wyceny. Sekcja tylko, gdy cos czeka. */
function Orders() {
  const zlecenia = useContext(ZleceniaCtx);
  if (zlecenia.length === 0) return null;
  return (
    <section className="corpSection">
      <div className="corpSection__head">
        <div className="corpSection__text">
          <h2 className="sectionTitle">Zlecenia w realizacji</h2>
        </div>
      </div>
      <div className="corpCard corpShell">
        <div className="corpShell__inner">
          <div className="opsTable">
            <div className="opsRow opsRow--head">
              <span>Data</span>
              <span>Typ zlecenia</span>
              <span>Fundusz</span>
              <span className="is-num">Kwota</span>
              <span className="is-num">Status</span>
            </div>
            {zlecenia.map((o) => (
              <div className="opsRow" key={o.id}>
                <span>{o.date}</span>
                <OpType type={o.type} negative={o.amount.startsWith('−')} />
                <span className="opsRow__name">
                  {o.fund}
                  <span className="opsRow__sub">{o.account}</span>
                </span>
                <span className="is-num">{o.amount}</span>
                <span className="is-num opsRow__status">
                  <OpStatus status={o.status} />
                </span>
              </div>
            ))}
          </div>
        </div>
        <div className="corpShell__foot">
          <div className="corpSection__foot corpShell__row">
            <span className="corpNote">Jednostki przydzielimy po najbliższym dniu wyceny</span>
          </div>
        </div>
      </div>
    </section>
  );
}

function Closed() {
  const [okres, setOkres] = useState('Od początku');
  const lata = ['Od początku', ...Array.from(new Set(FIO_CLOSED.map((r) => r.period.slice(-4)))).sort().reverse()];
  const rows = FIO_CLOSED.filter((r) => okres === 'Od początku' || r.period.endsWith(okres));
  return (
    <section className="corpSection">
      <div className="corpSection__head">
        <div className="corpSection__text">
          <h2 className="sectionTitle">Zamknięte pozycje</h2>
        </div>
        <DropdownV10 label="Okres zamknięcia" options={lata} value={okres} onChange={setOkres} />
      </div>
      <div className="corpCard corpShell">
        <div className="corpShell__inner">
          <div className="closedTable">
            <div className="closedRow closedRow--head">
              <span>Fundusz</span>
              <span>Okres inwestycji</span>
              <span>Jednostki</span>
              <span className="is-num">Zainwestowano</span>
              <span className="is-num">Otrzymano</span>
              <span className="is-num">Wynik</span>
              <span className="is-num">Stopa zwrotu</span>
            </div>
            {rows.map((r) => (
              <div className="closedRow" key={r.id}>
                <span className="closedRow__name">
                  {r.name}
                  <span className="closedRow__sub">{r.sub}</span>
                </span>
                <span className="closedRow__name">
                  {r.period}
                  <span className="closedRow__sub">{r.periodSub}</span>
                </span>
                <span className="closedRow__rate">{r.units}</span>
                <span className="is-num">{r.invested}</span>
                <span className="is-num">{r.received}</span>
                <span className="is-num is-positive">{r.result}</span>
                <span className="is-num">{r.irr}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

function Ops() {
  const openOps = useOpsNav();
  const okresy = ['Od początku', ...Array.from(new Set<string>(FIO_OPS.map((o) => o.date.slice(-4))))];
  const typy = useMemo(() => ['Wszystkie typy', ...Array.from(new Set<string>(FIO_OPS.map((o) => o.type)))], []);
  const [okres, setOkres] = useState('Od początku');
  const [typ, setTyp] = useState('Wszystkie typy');
  const rows = FIO_OPS.filter((o) => (okres === 'Od początku' || o.date.endsWith(okres)) && (typ === 'Wszystkie typy' || o.type === typ));
  return (
    <section className="corpSection">
      <div className="corpSection__head">
        <div className="corpSection__text">
          <h2 className="sectionTitle">Operacje</h2>
        </div>
        <div className="corpSection__actions">
          <DropdownV10 label="Okres" options={okresy} value={okres} onChange={setOkres} />
          <DropdownV10 label="Typ operacji" options={typy} value={typ} onChange={setTyp} />
          <button type="button" className="btn">
            <Download size={14} />
            Eksport XLS
          </button>
        </div>
      </div>
      <div className="corpCard corpShell">
        <div className="corpShell__inner">
          <div className="opsTable">
            <div className="opsRow opsRow--head">
              <span>Data</span>
              <span>Typ operacji</span>
              <span>Instrument</span>
              <span className="is-num">Kwota</span>
              <span className="is-num">Status</span>
            </div>
            {rows.slice(0, NA_START).map((o) => (
              <div className="opsRow" key={o.id}>
                <span>{o.date}</span>
                <OpType type={o.type} negative={o.negative} />
                <span className="opsRow__name">
                  {o.instrument}
                  <span className="opsRow__sub">{o.account}</span>
                </span>
                <span className={`is-num ${o.negative ? '' : 'is-positive'}`}>{o.amount}</span>
                <span className="is-num opsRow__status">
                  <OpStatus status={o.status} />
                </span>
              </div>
            ))}
            {rows.length === 0 && <p className="corpNote otEmpty">Brak operacji dla wybranych filtrów.</p>}
          </div>
        </div>
        <div className="corpShell__foot">
          <div className="corpSection__foot corpShell__row">
            <span className="corpNote">
              Wyświetlono {Math.min(rows.length, NA_START)} z {rows.length} operacji
            </span>
            <span className="corpLink" role="link" tabIndex={0} onClick={() => openOps?.(FIO_KONTA.map((k) => k.id))}>
              Zobacz wszystkie w Operacjach
              <ChevronRight size={14} />
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}

/* Pozycja = fundusz na konkretnym rachunku (ten sam fundusz moze byc na Glownym i IKE). */
type Pozycja = { key: string; fund: FioFund; account: string; units: number; value: number };
const POZYCJE: Pozycja[] = FIO_FUNDS.flatMap((f) => f.accounts.map((a) => ({ key: `${f.id}-${a.name}`, fund: f, account: a.name, units: a.units, value: a.value })));

/* Wolna gotowka PLN na rachunkach z FIO (cashV10, stan 20.11.2026) — limit nabycia. */
const WOLNA: Record<string, number> = { Główny: 77394, IKE: 46237, OKI: 30000 };

/* Jeden formularz dla obu zlecen FIO: odkupienie (limit = wartosc pozycji, chip „Wszystkie
   jednostki”) i nabycie (limit = wolna gotowka PLN na rachunku). */
export function ZlecenieFioOkno({ typ, fundId, onClose, onDone }: { typ: 'odkupienie' | 'nabycie'; fundId?: string; onClose: () => void; onDone: (o: FioOrder) => void }) {
  const kup = typ === 'nabycie';
  const [krok, setKrok] = useState<1 | 2 | 3>(1);
  const [key, setKey] = useState((fundId && POZYCJE.find((x) => x.fund.id === fundId)?.key) || POZYCJE[0].key);
  const [kwota, setKwota] = useState('');
  const p = POZYCJE.find((x) => x.key === key) ?? POZYCJE[0];
  const v = parseZl(kwota);
  const wolna = WOLNA[p.account] ?? 0;
  const wszystko = !kup && v >= p.value;
  const blad = kup
    ? v > wolna ? `Wolna gotówka na rachunku ${p.account}: ${pln(wolna)}.` : undefined
    : v > p.value ? `Na tym rachunku masz ${pln(p.value)} w tym funduszu.` : undefined;
  const ok = v > 0 && !blad;
  const sub = `Wycena jednostek codziennie · ostatnia z ${FIO_PRICE_DATE}`;
  const opcjeFunduszy = POZYCJE.map((x) => ({ id: x.key, name: x.fund.name, sub: `${x.account} · ${jedn(x.units)}`, value: pln(x.value) }));
  const zmienFundusz = (v: string) => {
    setKey(v);
    setKwota('');
  };
  const rows: [string, string][] = [
    ['Fundusz', p.fund.name],
    ['Rachunek', p.account],
    [kup ? 'Kwota nabycia' : 'Kwota odkupienia', wszystko ? `${pln(p.value)} · wszystkie jednostki` : pln(v)],
    ...(kup ? ([['Płatność', `wolna gotówka na rachunku ${p.account}`]] as [string, string][]) : []),
    ['Jednostki', `ok. ${jedn(wszystko ? p.units : v / p.fund.price)} wg wyceny z ${FIO_PRICE_DATE}`],
    ['Realizacja', 'po najbliższym dniu wyceny'],
  ];
  if (krok === 3)
    return (
      <Modal title="Zlecenie złożone" sub={p.fund.name} size="sm" bodyClassName="formBody" onClose={onClose} foot={<button type="button" className="btn btn--primary" onClick={onClose}>Gotowe</button>}>
        <div className="cfDone cfDone--modal">
          <span className="cfDone__icon" aria-hidden="true">
            <Check size={22} />
          </span>
          <h3 className="cfDone__title">{kup ? 'Przyjęliśmy zlecenie nabycia' : 'Przyjęliśmy zlecenie odkupienia'}</h3>
          <p className="cfDone__sub">
            {kup
              ? `Zablokowaliśmy ${pln(v)} na rachunku ${p.account}. Fundusz przydzieli jednostki po najbliższym dniu wyceny, po cenie z tego dnia.`
              : `Fundusz odkupi jednostki po najbliższym dniu wyceny, po cenie z tego dnia. Środki trafią na rachunek ${p.account}.`}
          </p>
        </div>
      </Modal>
    );
  if (krok === 2)
    return (
      <Modal
        title={kup ? 'Potwierdź zlecenie nabycia' : 'Potwierdź zlecenie odkupienia'}
        sub={sub}
        size="sm"
        bodyClassName="formBody"
        onClose={onClose}
        foot={
          <>
            <button type="button" className="btn" onClick={() => setKrok(1)}>
              Wstecz
            </button>
            <button
              type="button"
              className="btn btn--primary"
              onClick={() => {
                onDone(
                  kup
                    ? { id: `n${Date.now()}`, date: '21.12.2026', type: 'Zlecenie nabycia', fund: p.fund.name, account: p.account, amount: `−${pln(v)}`, status: 'Środki zablokowane' }
                    : { id: `n${Date.now()}`, date: '21.12.2026', type: 'Zlecenie odkupienia', fund: p.fund.name, account: p.account, amount: `+${pln(wszystko ? p.value : v)}`, status: 'W rozliczeniu' },
                );
                setKrok(3);
              }}
            >
              Potwierdzam
            </button>
          </>
        }
      >
        <div className="cfData cfData--plain">
          {rows.map(([l, w]) => (
            <div className="cfData__row cfData__row--plain" key={l}>
              <span className="cfData__label">{l}</span>
              <span className="cfData__value">{w}</span>
            </div>
          ))}
        </div>
      </Modal>
    );
  return (
    <Modal
      title={kup ? 'Kup jednostki' : 'Zleć odkupienie'}
      sub={sub}
      size="sm"
      bodyClassName="formBody"
      onClose={onClose}
      hint={ok ? `Ok. ${jedn(wszystko ? p.units : v / p.fund.price)} wg wyceny z ${FIO_PRICE_DATE}` : undefined}
      foot={
        <>
          <button type="button" className="btn" onClick={onClose}>
            Anuluj
          </button>
          <button type="button" className="btn btn--primary" aria-disabled={!ok} onClick={() => ok && setKrok(2)}>
            Dalej
          </button>
        </>
      }
    >
      <span className="cfField__label">Fundusz</span>
      <PickSelect label="Fundusz" search="Szukaj funduszu" empty="Brak funduszy pasujących do" value={p.key} onChange={zmienFundusz} options={opcjeFunduszy} />
      <span className="cfField__label cfField__label--gap">{kup ? 'Kwota nabycia' : 'Kwota odkupienia'}</span>
      <AmountInput
        size="lg"
        currency="PLN"
        placeholder="0,00"
        value={kwota}
        onChange={setKwota}
        error={blad}
        hint={kup ? `Wolna gotówka na rachunku ${p.account}: ${pln(wolna)}` : `Masz ${pln(p.value)} na rachunku ${p.account}`}
        chips={kup ? undefined : [{ label: `Wszystkie jednostki — ${pln(p.value)}`, value: p.value }]}
      />
    </Modal>
  );
}

export const OdkupienieOkno = (p: { onClose: () => void; onDone: (o: FioOrder) => void }) => <ZlecenieFioOkno typ="odkupienie" {...p} />;
export const NabycieOkno = (p: { onClose: () => void; onDone: (o: FioOrder) => void }) => <ZlecenieFioOkno typ="nabycie" {...p} />;

/* Jedna glowna akcja ekranu: „Nowe zlecenie” z lista — nabycie albo odkupienie jednostek. */
export function ZlecenieMenu({ onPick }: { onPick: (t: 'nabycie' | 'odkupienie') => void }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useMenuAlign(ref, open);
  useEffect(() => {
    if (!open) return;
    const out = (e: MouseEvent) => !ref.current?.contains(e.target as Node) && setOpen(false);
    const key = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    document.addEventListener('mousedown', out);
    document.addEventListener('keydown', key);
    return () => {
      document.removeEventListener('mousedown', out);
      document.removeEventListener('keydown', key);
    };
  }, [open]);
  const pozycje: { t: 'nabycie' | 'odkupienie'; label: string }[] = [
    { t: 'nabycie', label: 'Kup jednostki' },
    { t: 'odkupienie', label: 'Zleć odkupienie' },
  ];
  return (
    <div className="acctFilter zlecMenu" ref={ref}>
      <button type="button" className="btn btn--primary" aria-haspopup="menu" aria-expanded={open} onClick={() => setOpen((o) => !o)}>
        Nowe zlecenie
        <ChevronDown size={14} className="acctFilter__chev" />
      </button>
      {open && (
        <div className="acctFilter__menu dropV10 zlecMenu__menu" role="menu" aria-label="Nowe zlecenie">
          {pozycje.map((x) => (
            <button
              type="button"
              role="menuitem"
              key={x.t}
              className="dropV10__item"
              onClick={() => {
                setOpen(false);
                onPick(x.t);
              }}
            >
              {x.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

/* Waluta bez funduszy: zamiast zer — co klient ma w innych walutach i powrot do Lacznie. */
function PustaWaluta({ waluta, onWaluta }: { waluta: Currency; onWaluta: (c: Currency) => void }) {
  const inne = (['PLN', 'USD'] as Currency[]).map((c) => widok(c)).filter((x) => x.funds.length > 0);
  return (
    <section className="corpEmptyState">
      <div className="corpEmptyState__mark" aria-hidden="true">
        <span>{waluta === 'EUR' ? '€' : waluta}</span>
      </div>
      <h2 className="corpEmptyState__title">Brak funduszy w {WALUTA_NAZWA[waluta]}</h2>
      <p className="corpEmptyState__text">Nie masz funduszy otwartych rozliczanych w {WALUTA_NAZWA[waluta]}.</p>
      <div className="corpEmptyState__actions">
        <button type="button" className="btn" onClick={() => onWaluta('Łącznie')}>
          Pokaż wszystkie waluty
        </button>
      </div>
      <div className="corpEmptyState__other">
        <span className="corpEmptyState__otherLabel">Twoje fundusze w innych walutach</span>
        <div className="corpEmptyState__list">
          {inne.map((x) => (
            <button type="button" className="corpEmptyState__cur" key={x.waluta} onClick={() => onWaluta(x.waluta)}>
              <span className="corpEmptyState__curCode">{x.waluta}</span>
              <span className="corpEmptyState__curValue">{x.kw(x.wartosc)}</span>
              <span className="corpEmptyState__curSub">{funduszeOdm(x.funds.length)}</span>
              <ChevronRight size={16} className="corpEmptyState__curChev" />
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}

export function FioV10({ onBack, onOpenClass, onOpenFund }: { onBack: () => void; onOpenClass?: (id: string) => void; onOpenFund?: (id: string) => void }) {
  const KONTA: AccountOption[] = FIO_KONTA;
  const [konta, setKonta] = useState<string[]>(KONTA.map((k) => k.id));
  const [nowe, setNowe] = useState<FioOrder[]>([]);
  const [okno, setOkno] = useState<'odkupienie' | 'nabycie' | null>(null);
  const [waluta, setWaluta] = useState<Currency>('Łącznie');
  const w = useMemo(() => widok(waluta), [waluta]);
  const { holderRef, bar } = useScreenBarV10(true, <ClassSwitch onBack={onBack} compact current="fio" title={TITLE} onOpenClass={onOpenClass} />, [konta.length, waluta]);
  return (
    <ZleceniaCtx.Provider value={[...nowe, ...FIO_ORDERS]}>
    <div className="screenOuter fioScreen">
      {bar}
      <div className="screen">
        <div className="content content--airy">
          <Breadcrumbs
            items={[
              { label: 'Portfel', onClick: onBack },
              { label: 'Aktywa', onClick: onBack },
              { label: TITLE },
            ]}
          />
          <div className="corpHead corpHead--center">
            <div className="corpHead__text">
              <ClassSwitch onBack={onBack} current="fio" title={TITLE} onOpenClass={onOpenClass} />
            </div>
            <div className="corpHead__dock" ref={holderRef}>
              <div className="corpHead__scope">
                <AccountFilterV10 options={KONTA} value={konta} onChange={setKonta} />
                <Pills items={CURRENCIES} value={waluta} onChange={(c) => setWaluta(c as Currency)} />
                <ZlecenieMenu onPick={setOkno} />
              </div>
            </div>
          </div>
          <WidokCtx.Provider value={w}>
          {w.funds.length === 0 ? (
            <PustaWaluta waluta={waluta} onWaluta={setWaluta} />
          ) : (
          <>
          <Summary />
          <FundAnalysisV10
            okresy={FIO_ANALIZA}
            start="12M"
            bezZakresu
            title="Zmiana wyceny"
            sub="posiadane jednostki, miesiąc po miesiącu"
          />
          <Exposure />
          <Structure
            onOpenFund={onOpenFund}
            scope={
              <>
                <AccountFilterV10 options={KONTA} value={konta} onChange={setKonta} />
                <Pills items={CURRENCIES} value={waluta} onChange={(c) => setWaluta(c as Currency)} />
              </>
            }
          />
          <Orders />
          <Closed />
          <Ops />
          </>
          )}
          </WidokCtx.Provider>
        </div>
      </div>
      {okno && <ZlecenieFioOkno typ={okno} onClose={() => setOkno(null)} onDone={(o) => setNowe((z) => [o, ...z])} />}
    </div>
    </ZleceniaCtx.Provider>
  );
}
