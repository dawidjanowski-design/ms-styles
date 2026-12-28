/* Analiza portfela funduszy (FIO, FIZ): szeroki wykres zmiany wyceny na cala siatke,
   pod nim jedna karta z dwiema kolumnami — stopa zwrotu i wynik portfela. Slupki w kolorze klasy (--c-corp
   nadpisany na ekranie), druga seria (np. dochody FIZ) w jasnym odcieniu, ulozona na pierwszej. */

import { useEffect, useRef, useState } from 'react';
import { Pills, RollText } from './ui';
import { TrendValue } from './Portfolio';
import { DropdownV10 } from './DropdownV10';
import { DateRangeV10, type DateRangeValue } from './DateRangeV10';
import { Tooltip } from './CorpBondsV10';
import { zl } from './kwota';
import { useTelefon } from './useTelefon';

const plnZnak = (v: number) => `${v > 0 ? '+' : v < 0 ? '−' : ''}${zl(Math.abs(v))} PLN`;

export type FundSeries = { name: string; values: number[]; soft?: boolean };
/** Jeden okres analizy: zmiana okresu podmienia caly komplet — slupki, sume, stope zwrotu i wynik. */
export type FundPeriod = {
  range: string;
  months: string[];
  series: FundSeries[];
  value: string;
  irr: string;
  result: string;
  parts: { label: string; value: string }[];
  /** rozbicie stopy zwrotu pod laczna, np. biezaca i historyczna */
  irrParts?: { label: string; value: string }[];
  /** podpis pod wynikiem, np. „wycena i odkupienia” */
  resultSub: string;
};
export type FundZakres = 'Wszystkie pozycje' | 'Aktualnie posiadane';

/* Wybor okresu z kalendarzem miesiecy: nazwy gotowych zakresow i miesiace z podpisow „XI 2026”. */
const NAZWY: Record<string, string> = {
  '1M': 'Ostatni miesiąc', '3M': '3 miesiące', '6M': '6 miesięcy', YTD: 'Od początku roku',
  '12M': '12 miesięcy', '24M': '24 miesiące', 'Od początku': 'Od początku',
};
const RZYM = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII'];
const naDate = (m: string) => {
  const [mc, rok] = m.split(' ');
  return new Date(Number(rok), RZYM.indexOf(mc), 1);
};
/* Wlasny zakres: wycinek najdluzszego okresu. Stopa zwrotu i wynik z odkupien nie sa liczone
   dla dowolnych miesiecy — tylko zmiana wyceny. */
function wycinek(baza: FundPeriod, od: Date, doo: Date): FundPeriod {
  const ok = baza.months.map((m) => naDate(m)).map((d) => d >= od && d <= doo);
  const months = baza.months.filter((_, i) => ok[i]);
  const series = baza.series.map((x) => ({ ...x, values: x.values.filter((_, i) => ok[i]) }));
  const suma = series.reduce((a, x) => a + x.values.reduce((t, v) => t + v, 0), 0);
  return {
    range: months.length > 1 ? `${months[0]} – ${months[months.length - 1]}` : months[0] ?? '',
    months,
    series,
    value: plnZnak(suma),
    irr: '—',
    result: plnZnak(suma),
    resultSub: 'zmiana wyceny w wybranym zakresie',
    parts: [{ label: baza.parts[0]?.label ?? 'Zmiana wyceny', value: plnZnak(suma) }],
  };
}

export function FundAnalysisV10({
  okresy,
  start,
  bezZakresu = false,
  title,
  sub,
}: {
  /** zakres pozycji -> pigulka okresu -> dane; „Aktualnie posiadane” bez wyniku z pozycji zamknietych */
  okresy: Record<FundZakres, Record<string, FundPeriod>>;
  /** okres na start; bez niego pierwszy z listy. Wiecej niz 3 okresy: wybor z listy zamiast pigulek */
  start?: string;
  /** bez wyboru zakresu pozycji — gdy stopa i wynik sa juz rozbite na biezace i sprzedane */
  bezZakresu?: boolean;
  title: string;
  sub: string;
}) {
  const [zakres, setZakres] = useState<FundZakres>('Wszystkie pozycje');
  const [okres, setOkres] = useState(start ?? Object.keys(okresy['Wszystkie pozycje'])[0]);
  const [hot, setHot] = useState<number | null>(null);
  /* Telefon: bez dymka — stukniecie w slupek wybiera miesiac (reszta przygaszona), a kwota i podpis
     karty pokazuja ten miesiac; drugie stukniecie, inny okres albo zakres wraca do sumy okresu. */
  const tel = useTelefon();
  const [pick, setPick] = useState<number | null>(null);
  useEffect(() => setPick(null), [okres, zakres, tel]);
  const lista = okresy[zakres];
  const kalendarz = Object.keys(lista).length > 3;
  const baza = Object.values(lista).reduce((a, x) => (x.months.length > a.months.length ? x : a));
  const pierwszy = baza.months.find((_, i) => baza.series.some((x) => x.values[i] !== 0)) ?? baza.months[0];
  const presety = Object.entries(lista).map(([k, x]) => ({
    label: NAZWY[k] ?? k,
    from: naDate(x.months.find((m) => naDate(m) >= naDate(pierwszy)) ?? x.months[0]),
    to: naDate(x.months[x.months.length - 1]),
  }));
  const [wlasny, setWlasny] = useState<DateRangeValue | null>(null);
  useEffect(() => setPick(null), [wlasny]);
  const okresNaKalendarz: DateRangeValue = wlasny ?? { ...presety[Object.keys(lista).indexOf(okres)], preset: NAZWY[okres] ?? okres };
  const { range, months, series, value, irr, irrParts, result, parts, resultSub } = wlasny ? wycinek(baza, wlasny.from, wlasny.to) : lista[okres];
  /* Przy dluzszych okresach podpisy tylko co kwartal (I, IV, VII, X), styczen z rokiem. */
  const podpis = (m: string) => {
    const [mc, rok] = m.split(' ');
    if (months.length <= 12) return mc;
    if (!['I', 'IV', 'VII', 'X'].includes(mc)) return '';
    return mc === 'I' ? `I ${rok}` : mc;
  };
  /* Wykres buduje sie, gdy wjedzie w widok, i od nowa po zmianie okresu. */
  const chartRef = useRef<HTMLDivElement>(null);
  const [widac, setWidac] = useState(false);
  useEffect(() => {
    const el = chartRef.current;
    if (!el) return;
    if (typeof IntersectionObserver === 'undefined') return setWidac(true);
    const io = new IntersectionObserver(([e]) => e.isIntersecting && (setWidac(true), io.disconnect()), { threshold: 0.3 });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  const sumy = months.map((_, i) => series.reduce((a, s) => a + Math.max(0, s.values[i]), 0));
  const max = Math.max(...sumy, 1);
  return (
    <section className="corpSection">
      <div className="corpSection__head">
        <div className="result__titleRow">
          <h2 className="sectionTitle">Analiza portfela</h2>
          <span className="result__period">{range}</span>
        </div>
        <div className="corpSection__actions">
          {!bezZakresu && (
            <DropdownV10 label="Zakres pozycji" options={['Wszystkie pozycje', 'Aktualnie posiadane']} value={zakres} onChange={(z) => setZakres(z as FundZakres)} />
          )}
          {kalendarz ? (
            <DateRangeV10
              miesiace
              presety={presety}
              today={naDate(baza.months[baza.months.length - 1])}
              min={naDate(pierwszy)}
              value={okresNaKalendarz}
              onChange={(r) => {
                setHot(null);
                const k = Object.keys(lista).find((x) => (NAZWY[x] ?? x) === r.preset);
                if (k) return setOkres(k), setWlasny(null);
                setWlasny(r);
              }}
            />
          ) : (
            <Pills items={Object.keys(okresy[zakres])} value={okres} onChange={(o) => (setOkres(o), setHot(null))} />
          )}
        </div>
      </div>
      <div className="corpWidgets fundAnalysis">
        <article className="corpWidget fundAnalysis__wide">
          <div className="fundAnalysis__head">
            <div>
              <h3 className="corpWidget__title">{title}</h3>
              <div className="corpWidget__value">
                <RollText text={tel && pick !== null ? plnZnak(series.reduce((a, x) => a + x.values[pick], 0)) : value} />
              </div>
              <span className="corpWidget__sub">
                {tel && pick !== null
                  ? series.length > 1
                    ? `${months[pick]} · ${series.map((x) => `${x.name.toLowerCase()} ${x.values[pick] ? plnZnak(x.values[pick]) : 'brak'}`).join(' · ')}`
                    : months[pick]
                  : sub}
              </span>
            </div>
            {series.length > 1 && (
              <div className="corpLegend">
                {series.map((s) => (
                  <span className="corpLegend__item" key={s.name}>
                    <span className={`corpLegend__dot fundChart__dot ${s.soft ? 'is-soft' : ''}`} />
                    {s.name}
                  </span>
                ))}
              </div>
            )}
          </div>
          <div className={`corpSpark fundChart ${widac ? 'is-in' : ''} ${tel && pick !== null ? 'has-pick' : ''}`} ref={chartRef} onMouseLeave={() => setHot(null)}>
            {!tel && hot !== null && (
              <Tooltip at={((hot + 0.5) / months.length) * 100}>
                <span className="chartTip__title">{months[hot]}</span>
                {series.map((s) => (
                  <span className="chartTip__row" key={s.name}>
                    {s.name}
                    <strong>{s.values[hot] ? plnZnak(s.values[hot]) : 'brak'}</strong>
                  </span>
                ))}
              </Tooltip>
            )}
            <div className="corpSpark__bars fundChart__bars" key={okres}>
              {months.map((m, i) => (
                <button
                  type="button"
                  key={m}
                  className={`corpSpark__slot fundChart__slot ${(tel ? pick : hot) === i ? 'is-hot' : ''}`}
                  style={{ ['--i' as string]: i }}
                  aria-pressed={tel ? pick === i : undefined}
                  onClick={tel ? () => setPick(pick === i ? null : i) : undefined}
                  onMouseEnter={tel ? undefined : () => setHot(i)}
                  onFocus={tel ? undefined : () => setHot(i)}
                  onBlur={tel ? undefined : () => setHot(null)}
                  aria-label={`${m}: ${series.map((s) => `${s.name} ${s.values[i] ? plnZnak(s.values[i]) : 'brak'}`).join(', ')}`}
                >
                  {sumy[i] === 0 ? (
                    <span className="corpSpark__bar is-zero" style={{ height: '2px' }} />
                  ) : (
                    series.map((s) =>
                      s.values[i] > 0 ? (
                        <span
                          key={s.name}
                          className={`corpSpark__bar fundChart__bar ${s.soft ? 'is-soft' : ''}`}
                          style={{ height: `${(s.values[i] / max) * 100}%` }}
                        />
                      ) : null,
                    )
                  )}
                </button>
              ))}
            </div>
            <div className="fundChart__axis">
              {months.map((m) => (
                <span key={m}>{podpis(m)}</span>
              ))}
            </div>
          </div>
        </article>
        {/* Stopa zwrotu i wynik w jednej karcie: dwie kolumny wyrownane do tej samej linii,
            bez pustej karty z sama liczba. */}
        <article className="corpWidget fundAnalysis__wide fundResult">
          <div className="fundResult__col">
            <h3 className="corpWidget__title">Stopa zwrotu (IRR)</h3>
            <div className="corpWidget__value">
              <TrendValue value={irr} on roll />
            </div>
            <span className="corpWidget__sub">w skali roku, za wybrany okres</span>
            {irrParts && (
              <>
                <div className="divider" />
                <div className="corpWidget__parts">
                  {irrParts.map((p) => (
                    <div className="corpPart" key={p.label}>
                      <span className="corpPart__label">{p.label}</span>
                      <span className="corpPart__value">
                        <RollText text={p.value} />
                      </span>
                    </div>
                  ))}
                </div>
              </>
            )}
          </div>
          <div className="fundResult__col fundResult__col--parts">
            <h3 className="corpWidget__title">Wynik portfela</h3>
            <div className="corpWidget__value">
              <TrendValue value={result} on roll />
            </div>
            <span className="corpWidget__sub">{resultSub}</span>
            <div className="divider" />
            <div className="corpWidget__parts">
              {parts.map((p) => (
                <div className="corpPart" key={p.label}>
                  <span className="corpPart__label">{p.label}</span>
                  <span className="corpPart__value">
                    <RollText text={p.value} />
                  </span>
                </div>
              ))}
            </div>
          </div>
        </article>
      </div>
    </section>
  );
}
