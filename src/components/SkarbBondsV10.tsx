import { useOpsNav } from './opsNav';
/* Obligacje skarbowe (nr 13) — ten sam uklad co Obligacje korporacyjne (wzorzec),
   szkic B05 w Figmie. Bez Struktury emitentow (jeden emitent: Skarb Panstwa),
   bez Zamknietych pozycji i bez przelacznika walut (tylko PLN). */

import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { ChevronDown, ChevronRight, Download, Maximize2 } from '../icons/Feather';
import { Amount, Pills } from './ui';
import { TrendValue } from './Portfolio';
import { Breadcrumbs } from './Breadcrumbs';
import { AccountFilterV10, type AccountOption } from './AccountFilterV10';
import { DropdownV10 } from './DropdownV10';
import { useScreenBarV10 } from './ScreenBarV10';
import { ClassSwitch, FlowsLegend, Tooltip } from './CorpBondsV10';
import { CorpFullTableV10 } from './CorpFullTableV10';
import { DateRangeV10 } from './DateRangeV10';
import { ustawSerie } from '../data/corpMath';
import { OpStatus, OpType } from './OpsBitsV10';
import { zl } from './kwota';
import { skarbDane, SKARB_DJ, type SkarbData } from '../data/skarbV10';
import type { Serie } from '../data/corpV10';
import { useTelefon } from './useTelefon';

/* Dane klasy dla wybranego klienta (dj: 2 serie, pk: 8 serii na 3 rachunkach). */
const Dane = createContext<SkarbData>(SKARB_DJ);
const useDane = (): SkarbData => useContext(Dane);
const opis = (x: Serie) => `${x.base === 'stałe' ? 'stałe' : x.base} · ${x.coupon.toFixed(2).replace('.', ',')}%`;
const serieOdm = (n: number) => `${n} ${n === 1 ? 'seria' : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 10 || n % 100 >= 20) ? 'serie' : 'serii'}`;

const TITLE = 'Obligacje skarbowe';
const pln = (v: number) => `${zl(v)} PLN`;
const NA_START = 5;
/* Najwczesniejsza data wsrod serii (DD.MM.RRRR). */
const najblizsza = (lista: Serie[], get: (s: Serie) => string | undefined) =>
  lista
    .map(get)
    .filter((d): d is string => Boolean(d))
    .sort((a, b) => a.split('.').reverse().join('').localeCompare(b.split('.').reverse().join('')))[0] ?? '—';
/* Srednie wazone wartoscia — tak samo jak w Pełnej tabeli. */
const sredniaW = (lista: Serie[], pole: 'coupon' | 'rate') => {
  const v = lista.reduce((a, x) => a + x.value, 0);
  return `${(lista.reduce((a, x) => a + x[pole] * x.value, 0) / v).toFixed(2).replace('.', ',')}%`;
};

function Summary() {
  const d = useDane();
  const s = d.summary;
  const nominal = d.serie.reduce((a, x) => a + x.nominal, 0);
  const [calosc, dec] = zl(s.value).split(',');
  const stats = [
    { label: 'Wartość nominalna', value: pln(nominal), sub: 'suma nominałów serii' },
    { label: 'Śr. oprocentowanie (ważone)', value: sredniaW(d.serie, 'coupon'), sub: 'kupony, ważone wartością' },
    { label: 'Śr. rentowność (ważona)', value: sredniaW(d.serie, 'rate'), sub: 'do wykupu, w skali roku' },
    { label: 'Wypłacone odsetki 12M', value: pln(s.odsetki12m), sub: 'ostatnie 12 miesięcy, brutto' },
  ];
  return (
    <section className="resultCard">
      <div className="resultCard__lead">
        <span className="resultCard__caption">Wartość bieżąca</span>
        <div className="resultCard__amountRow">
          <Amount int={calosc} dec={`,${dec} PLN`} className="resultCard__amount" />
        </div>
        <span className="resultCard__note resultCard__note--left">{s.share}</span>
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
          Emitent<strong>1</strong>
        </span>
        <span className="corpCounter">
          Serie<strong>{d.serie.length}</strong>
        </span>
        <span className="corpCounter">
          Rachunki<strong>{d.konta.length}</strong>
        </span>
        <span className="corpCounter">
          Najbliższa wypłata odsetek<strong>{najblizsza(d.serie, (x) => x.nextCoupon)}</strong>
        </span>
        <span className="corpCounter">
          Najbliższy wykup<strong>{najblizsza(d.serie, (x) => x.maturity)}</strong>
        </span>
      </div>
    </section>
  );
}

function Structure({ scope }: { scope: ReactNode }) {
  const [miara, setMiara] = useState('Nominał');
  const [full, setFull] = useState(false);
  const d = useDane();
  const wartosc = miara === 'Wartość';
  const suma = d.serie.reduce((a, x) => a + (wartosc ? x.value : x.nominal), 0);
  return (
    <section className="corpSection">
      <CorpFullTableV10 open={full} currency="PLN" onClose={() => setFull(false)} onOpenIssuer={() => {}} onOpenSeries={() => {}} flat scope={scope} title={TITLE} />
      <div className="corpSection__head">
        <div className="corpSection__text">
          <h2 className="sectionTitle">Struktura portfela</h2>
        </div>
        <div className="corpSection__actions">
          <Pills items={['Nominał', 'Wartość']} value={miara} onChange={setMiara} />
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
              <span className="table__th">Seria</span>
              <span className="table__th is-right">Oprocentowanie</span>
              <span className="table__th is-right">Wykup</span>
              <span className="table__th is-right">{wartosc ? 'Wartość bieżąca' : 'Wartość nominalna'}</span>
              <span />
            </div>
            {[...d.serie].sort((a, b) => (wartosc ? b.value - a.value : b.nominal - a.nominal)).map((r) => (
              <div className="seriesRow is-static" key={r.id}>
                <span className="seriesRow__titleBlock">
                  <span className="seriesRow__name">{r.issuer}</span>
                  <span className="seriesRow__sub">
                    {r.ticker} · {r.count} szt. · {r.cur}
                  </span>
                </span>
                <span className="seriesRow__cell">{opis(r)}</span>
                <span className="seriesRow__cell">{r.maturity}</span>
                <span className="seriesRow__value">{pln(wartosc ? r.value : r.nominal)}</span>
                <span className="seriesRow__chev" aria-hidden="true" />
              </div>
            ))}
          </div>
        </div>
        <div className="corpShell__foot">
          <div className="corpShell__row strV13__foot">
            <span className="corpNote">{serieOdm(d.serie.length)}</span>
            <span className="corpNote strV13__sum">
              Średnio <strong>{sredniaW(d.serie, 'coupon')}</strong>
            </span>
            <span className="corpNote strV13__sum strV13__sum--value">
              Suma <strong>{pln(suma)}</strong>
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}

function InterestBars({ pick, onPick }: { pick?: number | null; onPick?: (i: number | null) => void }) {
  const [hot, setHot] = useState<number | null>(null);
  const bars = useDane().interest12m;
  const max = Math.max(...bars.map((b) => b.value));
  /* Telefon (onPick): bez dymka — stukniecie wybiera miesiac, drugie stukniecie zdejmuje wybor. */
  const tel = !!onPick;
  return (
    <div className={`corpSpark ${tel && pick != null ? 'has-pick' : ''}`} onMouseLeave={() => setHot(null)}>
      {!tel && hot !== null && (
        <Tooltip at={((hot + 0.5) / bars.length) * 100}>
          <span className="chartTip__title">{bars[hot].label}</span>
          <span className="chartTip__row">
            Wypłacone odsetki<strong>{bars[hot].value ? pln(bars[hot].value) : 'brak'}</strong>
          </span>
        </Tooltip>
      )}
      <div className="corpSpark__bars">
        {bars.map((b, i) => (
          <button
            type="button"
            key={b.label}
            className={`corpSpark__slot ${(tel ? pick : hot) === i ? 'is-hot' : ''}`}
            aria-pressed={tel ? pick === i : undefined}
            onClick={tel ? () => onPick!(pick === i ? null : i) : undefined}
            onMouseEnter={tel ? undefined : () => setHot(i)}
            onFocus={tel ? undefined : () => setHot(i)}
            onBlur={tel ? undefined : () => setHot(null)}
            aria-label={`${b.label}: ${b.value ? pln(b.value) : 'brak wypłat'}`}
          >
            <span className={`corpSpark__bar ${b.value ? "" : "is-zero"}`} style={{ height: b.value ? `${Math.max(8, (b.value / max) * 100)}%` : "2px" }} />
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
  '12M': 'XI 2025 – X 2026',
  '24M': 'XI 2024 – X 2026',
  'Od początku': 'XI 2024 – X 2026',
};

function Analysis() {
  const d = useDane();
  const [zakres, setZakres] = useState('Wszystkie pozycje');
  const [okres, setOkres] = useState('12M');
  /* Telefon: wybrany miesiac zastepuje kwote i podpis karty odsetek; inny okres, zakres albo szerokosc zdejmuje wybor. */
  const tel = useTelefon();
  const [pick, setPick] = useState<number | null>(null);
  useEffect(() => setPick(null), [okres, zakres, tel]);
  const bar = tel && pick !== null ? d.interest12m[pick] : null;
  return (
    <section className="corpSection corpAnalysis">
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
          <h3 className="corpWidget__title">Wypłacone odsetki</h3>
          <div className="corpWidget__value">{bar ? (bar.value ? pln(bar.value) : 'brak wypłat') : pln(d.summary.odsetki12m)}</div>
          <span className="corpWidget__sub">{bar ? bar.label : `kupony z ${serieOdm(d.serie.length).replace(/serie$/, 'serii')}, przed podatkiem`}</span>
          <InterestBars pick={tel ? pick : undefined} onPick={tel ? setPick : undefined} />
        </article>
        <article className="corpWidget corpWidget--plain">
          <h3 className="corpWidget__title">Stopa zwrotu (IRR)</h3>
          <div className="corpWidget__value">
            <TrendValue value={d.result.irr} on />
          </div>
          <span className="corpWidget__sub">w skali roku</span>
        </article>
        <article className="corpWidget">
          <h3 className="corpWidget__title">Wynik portfela</h3>
          <div className="corpWidget__value">
            <TrendValue value={d.result.value} on />
          </div>
          <span className="corpWidget__sub">nominalnie, po prowizjach</span>
          <div className="divider" />
          <div className="corpWidget__parts">
            {d.result.parts.map((p) => (
              <div className="corpPart" key={p.label}>
                <span className="corpPart__label">{p.label}</span>
                <span className={`corpPart__value ${p.negative ? 'is-negative' : ''}`}>{p.value}</span>
              </div>
            ))}
          </div>
        </article>
      </div>
    </section>
  );
}

function Flows() {
  const FL = useDane().flows;
  const [hot, setHot] = useState<number | null>(null);
  const odsMax = Math.max(...FL.map((m) => m.interest));
  const nomMax = Math.max(...FL.map((m) => m.nominal));
  /* Telefon: zamiast dymka wiersz nad wykresem z wybranym miesiacem; na start najblizszy miesiac
     z jakimkolwiek przeplywem (odsetki albo wykup). Stukniecie w slupek zmienia wybor. */
  const tel = useTelefon();
  const [pick, setPick] = useState(() => Math.max(0, FL.findIndex((m) => m.nominal > 0 || m.interest > 0)));
  const p = FL[pick];
  return (
    <section className="corpSection corpFlowsSec">
      <div className="corpSection__head">
        <div className="corpSection__text">
          <h2 className="sectionTitle">Zapadalność i odsetki</h2>
        </div>
        <div className="corpSection__actions">
          <button type="button" className="selectBtn">
            Nominał i odsetki
            <ChevronDown size={14} className="icon--muted" />
          </button>
          <DateRangeV10 today={new Date(2026, 10, 20)} />
        </div>
      </div>
      <div className="corpCard">
        <FlowsLegend />
        {tel && (
          <div className="flowPick" aria-live="polite">
            <span className="flowPick__title">{p.full}</span>
            <span className="flowPick__rows">
              {p.nominal > 0 && (
                <span className="flowPick__row">
                  <span className="chartTip__dot" style={{ background: 'var(--c-corp)' }} />
                  Wartość nominalna<strong>{pln(p.nominal)}</strong>
                </span>
              )}
              <span className="flowPick__row">
                <span className="chartTip__dot" style={{ background: 'var(--c-interest, var(--c-corp-soft))' }} />
                Odsetki<strong>{p.interest ? pln(p.interest) : 'brak'}</strong>
              </span>
            </span>
            {p.note && <span className="flowPick__note">{p.note}</span>}
          </div>
        )}
        <div className={`corpFlows ${tel ? 'has-pick' : ''}`} onMouseLeave={() => setHot(null)}>
          {!tel && hot !== null && (
            <Tooltip at={((hot + 0.5) / FL.length) * 100}>
              <span className="chartTip__title">{FL[hot].full}</span>
              {FL[hot].nominal > 0 && (
                <span className="chartTip__row">
                  <span className="chartTip__dot" style={{ background: 'var(--c-corp)' }} />
                  Wartość nominalna<strong>{pln(FL[hot].nominal)}</strong>
                </span>
              )}
              {FL[hot].interest > 0 && (
                <span className="chartTip__row">
                  <span className="chartTip__dot" style={{ background: 'var(--c-interest, var(--c-corp-soft))' }} />
                  Odsetki<strong>{pln(FL[hot].interest)}</strong>
                </span>
              )}
              {FL[hot].note && <span className="chartTip__note">{FL[hot].note}</span>}
              {!FL[hot].nominal && !FL[hot].interest && <span className="chartTip__row">Brak przepływów</span>}
            </Tooltip>
          )}
          {FL.map((m, i) => (
            <button
              type="button"
              className={`corpFlow ${(tel ? pick : hot) === i ? 'is-hot' : ''}`}
              key={m.label}
              aria-pressed={tel ? pick === i : undefined}
              onClick={tel ? () => setPick(i) : undefined}
              onMouseEnter={tel ? undefined : () => setHot(i)}
              onFocus={tel ? undefined : () => setHot(i)}
              onBlur={tel ? undefined : () => setHot(null)}
              aria-label={`${m.full}: nominał ${pln(m.nominal)}, odsetki ${pln(m.interest)}`}
            >
              <span className="corpFlow__stack">
                {m.nominal > 0 && (
                  <span className="corpFlow__bar corpFlow__bar--strong" style={{ height: `calc((100% - 76px) * ${m.nominal / nomMax})` }} />
                )}
                {m.interest > 0 && (
                  <span className="corpFlow__bar corpFlow__bar--soft" style={{ height: `${Math.max(8, (m.interest / odsMax) * 72)}px` }} />
                )}
              </span>
              <span className="corpFlow__label">{m.label}</span>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}

/* Archiwum pozycji sprzedanych lub wykupionych — jak we wzorcu; klient nie ma
   jeszcze zamknietych skarbowych, wiec naglowki zostaja, a w miejscu wierszy pusty stan. */
function Closed() {
  const wszystkie = useDane().closed;
  const [okres, setOkres] = useState('Od początku');
  const lata = ['Od początku', ...Array.from(new Set(wszystkie.map((r) => r.period.slice(-4)))).sort().reverse()];
  const closed = wszystkie.filter((r) => okres === 'Od początku' || r.period.endsWith(okres));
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
              <span>Emitent i seria</span>
              <span>Okres inwestycji</span>
              <span>Oprocentowanie</span>
              <span className="is-num">Zainwestowano</span>
              <span className="is-num">Otrzymano</span>
              <span className="is-num">Wynik</span>
              <span className="is-num">Stopa zwrotu</span>
            </div>
            {closed.map((r) => (
              <div className="closedRow" key={r.id}>
                <span className="closedRow__name">
                  {r.name}
                  <span className="closedRow__sub">{r.sub}</span>
                </span>
                <span className="closedRow__name">
                  {r.period}
                  <span className="closedRow__sub">{r.periodSub}</span>
                </span>
                <span className="closedRow__rate">{r.rate}</span>
                <span className="is-num">{r.invested}</span>
                <span className="is-num">{r.received}</span>
                <span className="is-num is-positive">{r.result}</span>
                <span className="is-num">{r.irr}</span>
              </div>
            ))}
            {closed.length === 0 && <p className="corpNote otEmpty">Nie masz jeszcze sprzedanych ani wykupionych obligacji skarbowych.</p>}
          </div>
        </div>
      </div>
    </section>
  );
}

function Ops() {
  const openOps = useOpsNav();
  const kontaIds = useDane().konta.map((k) => k.id);
  const OPS = useDane().ops;
  const okresy = ['Od początku', ...Array.from(new Set<string>(OPS.map((o: { date: string }) => o.date.slice(-4))))];
  const typy = useMemo(() => ['Wszystkie typy', ...Array.from(new Set<string>(OPS.map((o: { type: string }) => o.type)))], [OPS]);
  const [okres, setOkres] = useState('Od początku');
  const [typ, setTyp] = useState('Wszystkie typy');
  const rows = OPS.filter((o) => (okres === 'Od początku' || o.date.endsWith(okres)) && (typ === 'Wszystkie typy' || o.type === typ));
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
            <span className="corpLink" role="link" tabIndex={0} onClick={() => openOps?.(kontaIds)}>
              Zobacz wszystkie w Operacjach
              <ChevronRight size={14} />
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}

export function SkarbBondsV10({ onBack, onOpenClass, client }: { onBack: () => void; onOpenClass?: (id: string) => void; client?: string }) {
  const d = skarbDane(client);
  const KONTA: AccountOption[] = d.konta;
  /* Pełna tabela (wspolna z korporacyjnymi) czyta serie z corpMath. */
  ustawSerie(d.serie);
  const [konta, setKonta] = useState<string[]>(KONTA.map((k) => k.id));
  const { holderRef, bar } = useScreenBarV10(
    true,
    <ClassSwitch onBack={onBack} compact current="skarb" title={TITLE} onOpenClass={onOpenClass} />,
    [konta.length],
  );
  return (
    <Dane.Provider value={d}>
    <div className="screenOuter skarbScreen">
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
              <ClassSwitch onBack={onBack} current="skarb" title={TITLE} onOpenClass={onOpenClass} />
            </div>
            <div className="corpHead__dock" ref={holderRef}>
              <div className="corpHead__scope">
                <AccountFilterV10 options={KONTA} value={konta} onChange={setKonta} />
              </div>
            </div>
          </div>
          <Summary />
          <Structure scope={<AccountFilterV10 options={KONTA} value={konta} onChange={setKonta} />} />
          <Analysis />
          <Flows />
          <Closed />
          <Ops />
        </div>
      </div>
    </div>
    </Dane.Provider>
  );
}
