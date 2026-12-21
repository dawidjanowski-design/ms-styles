/* Fundusze Inwestycyjne Otwarte (nr 13) — ekran klasy wg wzorca Obligacji korporacyjnych
   (wireframe B06 w Figmie). Zamiast serii: fundusze i jednostki uczestnictwa (wycena
   codzienna), zamiast odsetek: zmiana wyceny, bez okien wykupu (odkupienie w kazdy dzien
   wyceny). */

import { useMemo, useState, type ReactNode } from 'react';
import { ChevronRight, Download, Maximize2 } from '../icons/Feather';
import { FundsFullTable, type FullCol } from './FundsFullTableV10';
import { Amount, Pills } from './ui';
import { TrendValue } from './Portfolio';
import { Breadcrumbs } from './Breadcrumbs';
import { AccountFilterV10, type AccountOption } from './AccountFilterV10';
import { DropdownV10 } from './DropdownV10';
import { useScreenBarV10 } from './ScreenBarV10';
import { ClassSwitch, Tooltip } from './CorpBondsV10';
import { OpStatus, OpType } from './OpsBitsV10';
import { useOpsNav } from './opsNav';
import { zl } from './kwota';
import { FIO_CLOSED, FIO_FUNDS, FIO_GAIN_12M, FIO_KONTA, FIO_OPS, FIO_ORDERS, FIO_PRICE_DATE, FIO_RESULT, FIO_SUMMARY, fioUnits, fioValue, type FioFund } from '../data/fioV10';

const TITLE = 'Fundusze Inwestycyjne Otwarte';
const pln = (v: number) => `${zl(v)} PLN`;
const plnZnak = (v: number) => `${v > 0 ? '+' : v < 0 ? '−' : ''}${zl(Math.abs(v))} PLN`;
const jedn = (v: number) => `${v.toFixed(3).replace('.', ',').replace(/\B(?=(\d{3})+(?!\d))/g, ' ')} j.`;
const NA_START = 5;
const funduszeOdm = (n: number) => `${n} ${n === 1 ? 'fundusz' : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 10 || n % 100 >= 20) ? 'fundusze' : 'funduszy'}`;

const wartosc = FIO_FUNDS.reduce((a, f) => a + fioValue(f), 0);
const wynik12m = FIO_FUNDS.reduce((a, f) => a + f.result12m, 0);
const rachunki = new Set(FIO_FUNDS.flatMap((f) => f.accounts.map((a) => a.name)));

function Summary() {
  const [calosc, dec] = zl(wartosc).split(',');
  const stats = [
    { label: 'Wynik 12M', value: FIO_RESULT.value, sub: 'wycena i odkupienia' },
    { label: 'Stopa zwrotu 12M (IRR)', value: FIO_RESULT.irr, sub: 'ostatnie 12 miesięcy' },
    { label: 'Zmiana wyceny 12M', value: plnZnak(wynik12m), sub: 'posiadane jednostki' },
    { label: 'Ostatnia wycena', value: FIO_PRICE_DATE, sub: 'jednostki wyceniane codziennie' },
  ];
  return (
    <section className="resultCard">
      <div className="resultCard__lead">
        <span className="resultCard__caption">Wartość bieżąca</span>
        <div className="resultCard__amountRow">
          <Amount int={calosc} dec={`,${dec} PLN`} className="resultCard__amount" />
        </div>
        <span className="resultCard__note resultCard__note--left">
          {FIO_SUMMARY.share} · wycena jednostek z {FIO_PRICE_DATE}
        </span>
      </div>
      <div className="divider" />
      <div className="resultCard__stats">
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
          Fundusze<strong>{FIO_FUNDS.length}</strong>
        </span>
        <span className="corpCounter">
          Rachunki<strong>{rachunki.size}</strong>
        </span>
        <span className="corpCounter">
          Zlecenia w realizacji<strong>{FIO_ORDERS.length}</strong>
        </span>
      </div>
    </section>
  );
}

/* Pelna tabela FIO: wszystkie kolumny funduszu, sortowanie, wybor kolumn, eksport. */
const pct1 = (v: number) => `${v.toFixed(1).replace('.', ',')}%`;
const FULL_COLS: FullCol<FioFund>[] = [
  { id: 'name', label: 'Fundusz', w: 'minmax(260px, 1fr)', get: (f) => f.name, show: (f) => f.name, sub: (f) => f.umbrella },
  { id: 'units', label: 'Jednostki', num: true, w: '130px', get: fioUnits, show: (f) => jedn(fioUnits(f)) },
  { id: 'price', label: 'Wycena jednostki', num: true, w: '150px', get: (f) => f.price, show: (f) => pln(f.price), sub: () => FIO_PRICE_DATE },
  { id: 'value', label: 'Wartość bieżąca', num: true, w: '150px', get: fioValue, show: (f) => pln(fioValue(f)) },
  { id: 'result', label: 'Wynik 12M', num: true, w: '150px', get: (f) => f.result12m, show: (f) => plnZnak(f.result12m) },
  { id: 'accounts', label: 'Rachunki', w: '140px', get: (f) => f.accounts.map((a) => a.name).join(', '), show: (f) => f.accounts.map((a) => a.name).join(', ') },
  { id: 'share', label: 'Udział', num: true, w: '72px', get: fioValue, show: (f) => pct1((fioValue(f) / wartosc) * 100) },
];

function Structure({ scope }: { scope: ReactNode }) {
  const [miara, setMiara] = useState('Wartość');
  const [full, setFull] = useState(false);
  const opis = `${funduszeOdm(FIO_FUNDS.length)} · ${rachunki.size} rachunki`;
  const wyn = miara === 'Wynik 12M';
  const wiersze = [...FIO_FUNDS].sort((a, b) => fioValue(b) - fioValue(a));
  return (
    <section className="corpSection">
      <FundsFullTable
        open={full}
        onClose={() => setFull(false)}
        scope={scope}
        sub={`${TITLE} · ${opis}`}
        rows={FIO_FUNDS}
        cols={FULL_COLS}
        razem={{ units: '—', price: '—', value: pln(wartosc), result: plnZnak(wynik12m), accounts: [...rachunki].join(', '), share: '100,0%' }}
        razemSub={opis}
        file="struktura-fio"
      />
      <div className="corpSection__head">
        <div className="corpSection__text">
          <h2 className="sectionTitle">Struktura portfela</h2>
        </div>
        <div className="corpSection__actions">
          <Pills items={['Wartość', 'Wynik 12M']} value={miara} onChange={setMiara} />
          <button type="button" className="btn" onClick={() => setFull(true)}>
            <Maximize2 size={14} />
            Pełna tabela
          </button>
        </div>
      </div>
      <div className="corpCard corpShell strV13">
        <div className="corpShell__inner">
          <div className="seriesTable">
            <div className="seriesRow seriesRow--head">
              <span className="table__th">Fundusz</span>
              <span className="table__th is-right">Jednostki</span>
              <span className="table__th is-right">Wycena jednostki</span>
              <span className="table__th is-right">{wyn ? 'Wynik 12M' : 'Wartość bieżąca'}</span>
              <span />
            </div>
            {wiersze.map((f: FioFund) => (
              <div className="seriesRow is-static" key={f.id}>
                <span className="seriesRow__titleBlock">
                  <span className="seriesRow__name">{f.name}</span>
                  <span className="seriesRow__sub">
                    {f.umbrella} · {f.accounts.map((a) => a.name).join(', ')}
                  </span>
                </span>
                <span className="seriesRow__cell">{jedn(fioUnits(f))}</span>
                <span className="seriesRow__cell seriesRow__cell--stack">
                  {pln(f.price)}
                  <span className="seriesRow__cellSub">{FIO_PRICE_DATE}</span>
                </span>
                <span className="seriesRow__value">{wyn ? plnZnak(f.result12m) : pln(fioValue(f))}</span>
                <span className="seriesRow__chev" aria-hidden="true" />
              </div>
            ))}
          </div>
        </div>
        <div className="corpShell__foot">
          <div className="corpShell__row strV13__foot">
            <span className="corpNote">{funduszeOdm(FIO_FUNDS.length)}</span>
            <span className="corpNote strV13__sum strV13__sum--value">
              Suma <strong>{wyn ? plnZnak(wynik12m) : pln(wartosc)}</strong>
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}

/* Zlecenia nabycia i odkupienia zlozone, a jeszcze nie wycenione — jednostki fundusz
   przydziela po najblizszym dniu wyceny. Sekcja tylko, gdy cos czeka. */
function Orders() {
  if (FIO_ORDERS.length === 0) return null;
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
            {FIO_ORDERS.map((o) => (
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

function GainBars() {
  const [hot, setHot] = useState<number | null>(null);
  const bars = FIO_GAIN_12M;
  const max = Math.max(...bars.map((b) => b.value));
  return (
    <div className="corpSpark" onMouseLeave={() => setHot(null)}>
      {hot !== null && (
        <Tooltip at={((hot + 0.5) / bars.length) * 100}>
          <span className="chartTip__title">{bars[hot].label}</span>
          <span className="chartTip__row">
            Zmiana wyceny<strong>{plnZnak(bars[hot].value)}</strong>
          </span>
        </Tooltip>
      )}
      <div className="corpSpark__bars">
        {bars.map((b, i) => (
          <button
            type="button"
            key={b.label}
            className={`corpSpark__slot ${hot === i ? 'is-hot' : ''}`}
            onMouseEnter={() => setHot(i)}
            onFocus={() => setHot(i)}
            onBlur={() => setHot(null)}
            aria-label={`${b.label}: ${plnZnak(b.value)}`}
          >
            <span className="corpSpark__bar" style={{ height: `${Math.max(8, (b.value / max) * 100)}%` }} />
          </button>
        ))}
      </div>
      <div className="corpSpark__axis">
        <span>{bars[0].label}</span>
        <span>{bars[bars.length - 1].label}</span>
      </div>
    </div>
  );
}

const OKRESY: Record<string, string> = {
  '12M': 'XII 2025 – XI 2026',
  '24M': 'XII 2024 – XI 2026',
  'Od początku': 'I 2025 – XI 2026',
};

function Analysis() {
  const [zakres, setZakres] = useState('Wszystkie pozycje');
  const [okres, setOkres] = useState('12M');
  return (
    <section className="corpSection">
      <div className="corpSection__head">
        <div className="result__titleRow">
          <h2 className="sectionTitle">Analiza portfela</h2>
          <span className="result__period">{OKRESY[okres]}</span>
        </div>
        <div className="corpSection__actions">
          <DropdownV10 label="Zakres pozycji" options={['Wszystkie pozycje', 'Aktualnie posiadane']} value={zakres} onChange={setZakres} />
          <Pills items={Object.keys(OKRESY)} value={okres} onChange={setOkres} />
        </div>
      </div>
      <div className="corpWidgets">
        <article className="corpWidget">
          <h3 className="corpWidget__title">Zmiana wyceny</h3>
          <div className="corpWidget__value">{plnZnak(wynik12m)}</div>
          <span className="corpWidget__sub">posiadane jednostki, miesiąc po miesiącu</span>
          <GainBars />
        </article>
        <article className="corpWidget corpWidget--plain">
          <h3 className="corpWidget__title">Stopa zwrotu (IRR)</h3>
          <div className="corpWidget__value">
            <TrendValue value={FIO_RESULT.irr} on />
          </div>
          <span className="corpWidget__sub">w skali roku</span>
        </article>
        <article className="corpWidget">
          <h3 className="corpWidget__title">Wynik portfela</h3>
          <div className="corpWidget__value">
            <TrendValue value={FIO_RESULT.value} on />
          </div>
          <span className="corpWidget__sub">wycena i odkupienia</span>
          <div className="divider" />
          <div className="corpWidget__parts">
            {FIO_RESULT.parts.map((p) => (
              <div className="corpPart" key={p.label}>
                <span className="corpPart__label">{p.label}</span>
                <span className="corpPart__value">{p.value}</span>
              </div>
            ))}
          </div>
        </article>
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

export function FioV10({ onBack, onOpenClass }: { onBack: () => void; onOpenClass?: (id: string) => void }) {
  const KONTA: AccountOption[] = FIO_KONTA;
  const [konta, setKonta] = useState<string[]>(KONTA.map((k) => k.id));
  const { holderRef, bar } = useScreenBarV10(true, <ClassSwitch onBack={onBack} compact current="fio" title={TITLE} onOpenClass={onOpenClass} />, [konta.length]);
  return (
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
              </div>
            </div>
          </div>
          <Summary />
          <Structure scope={<AccountFilterV10 options={KONTA} value={konta} onChange={setKonta} />} />
          <Orders />
          <Analysis />
          <Closed />
          <Ops />
        </div>
      </div>
    </div>
  );
}
