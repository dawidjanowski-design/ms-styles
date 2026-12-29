/* Ekran funduszu FIO (nr 13). Wejscie z wiersza funduszu w Strukturze portfela na ekranie FIO.
   Uklad jak karta emitenta w obligacjach (IssuerV10): okruszki, naglowek, karta wartosci
   i sekcje zawezone do jednego funduszu. Rozmowa z T. Milkosiem 28.12.2026: klient ma widziec,
   kiedy i po jakiej cenie kupil, numer zlecenia i dane samego produktu. */

import { useLayoutEffect, useMemo, useRef, useState } from 'react';
import { DateRangeV10, type DateRangeValue } from './DateRangeV10';
import { Amount } from './ui';
import { ChevronDown, Download } from '../icons/Feather';
import { Breadcrumbs } from './Breadcrumbs';
import { OpStatus, OpType } from './OpsBitsV10';
import { ZlecenieFioOkno, ZlecenieMenu } from './FioV10';
import { zl } from './kwota';
import { FIO_FUNDS, FIO_OPS, FIO_ORDERS, FIO_PRICE_DATE, FIO_KURS, type FioOrder, fioUnits, fioValue, fioWaluta, type FioFund } from '../data/fioV10';
import { FIO_DETAIL, FIO_MIESIACE, fioKoszt } from '../data/fioFundDetail';

const TITLE_FIO = 'Fundusze Inwestycyjne Otwarte';
const wartoscFio = FIO_FUNDS.reduce((a, f) => a + fioValue(f), 0);
const jedn = (v: number) => `${v.toFixed(3).replace('.', ',').replace(/\B(?=(\d{3})+(?!\d))/g, ' ')} j.`;
const znak = (v: number) => (v > 0 ? '+' : v < 0 ? '−' : '');
const pct1 = (v: number) => `${v.toFixed(1).replace('.', ',')}%`;

/* Kwoty w walucie funduszu: dane w PLN, fundusz dolarowy przeliczany kursem z dnia wyceny. */
export const kwotaFunduszu = (f: FioFund) => {
  const w = fioWaluta(f);
  const k = FIO_KURS[w];
  return {
    kw: (v: number) => `${zl(v / k)} ${w}`,
    kwZnak: (v: number) => `${znak(v)}${zl(Math.abs(v) / k)} ${w}`,
  };
};

function Summary({ f }: { f: FioFund }) {
  const d = FIO_DETAIL[f.id];
  const { kw, kwZnak } = kwotaFunduszu(f);
  const wartosc = fioValue(f);
  const koszt = fioKoszt(d);
  const wynik = wartosc - koszt;
  const jednostki = fioUnits(f);
  const [calosc, dec] = kw(wartosc).split(',');
  const zlecenia = FIO_ORDERS.filter((o) => o.fund === f.name).length;
  const stats = [
    { label: 'Wpłacone', value: kw(koszt), sub: 'koszt nabycia jednostek' },
    { label: 'Wynik od zakupu', value: kwZnak(wynik), sub: `${znak(wynik)}${pct1(Math.abs((wynik / koszt) * 100))} od wpłat` },
    { label: 'Średnia cena nabycia', value: kw(koszt / jednostki), sub: 'za jednostkę' },
    { label: 'Wycena jednostki', value: kw(f.price), sub: `z ${FIO_PRICE_DATE}` },
  ];
  if (f.dywidendy) {
    const suma = f.dywidendy.wyplacone.reduce((a, x) => a + x.kwota, 0);
    stats.push({ label: 'Dywidendy 12M', value: kwZnak(suma), sub: f.dywidendy.najblizsza ? `najbliższa ${f.dywidendy.najblizsza}` : 'wypłacone na rachunek' });
  }
  return (
    <section className="resultCard">
      <div className="resultCard__lead">
        <span className="resultCard__caption">Wartość bieżąca</span>
        <div className="resultCard__amountRow">
          <Amount int={calosc} dec={`,${dec}`} className="resultCard__amount" />
        </div>
        <span className="resultCard__note resultCard__note--left">{pct1((wartosc / wartoscFio) * 100)} funduszy otwartych</span>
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
          Jednostki<strong>{jedn(jednostki)}</strong>
        </span>
        <span className="corpCounter">
          Rachunki<strong>{f.accounts.length}</strong>
        </span>
        <span className="corpCounter">
          Nabycia<strong>{d.nabycia.length}</strong>
        </span>
        <span className="corpCounter">
          Zlecenia w realizacji<strong>{zlecenia}</strong>
        </span>
      </div>
    </section>
  );
}

/* ------------------------- wycena jednostki z momentami zakupu ------------------------- */

const RZYM = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII'];
const MIES = ['sty', 'lut', 'mar', 'kwi', 'maj', 'cze', 'lip', 'sie', 'wrz', 'paź', 'lis', 'gru'];
const naDate = (m: string) => {
  const [mc, rok] = m.split(' ');
  return new Date(Number(rok), RZYM.indexOf(mc), 1);
};
const zDaty = (d: string) => {
  const [dzien, mc, rok] = d.split('.').map(Number);
  return new Date(rok, mc - 1, dzien);
};
/* Wycena na koniec miesiaca i: punkt X = i. Zdarzenie z dnia d miesiaca m lezy miedzy koncem
   miesiaca m-1 a koncem miesiaca m. */
const pozycja = (d: Date) => {
  const i = FIO_MIESIACE.findIndex((m) => { const x = naDate(m); return x.getFullYear() === d.getFullYear() && x.getMonth() === d.getMonth(); });
  return Math.max(0, i - 1 + d.getDate() / 31);
};
function podzialki(min: number, max: number) {
  const zakres = max - min || 1;
  const krok = [0.25, 0.5, 1, 2, 2.5, 5, 10, 20].find((k) => zakres / k <= 4) ?? 20;
  const out: number[] = [];
  for (let k = Math.floor(min / krok); k <= Math.ceil(max / krok); k++) out.push(+(k * krok).toFixed(2));
  return out;
}
const PAD = { l: 8, r: 72, t: 16, b: 30 };
const H = 280;

type Zdarzenie = { x: number; cena: number; typ: 'Nabycie' | 'Dywidenda'; data: string; opis: string; nr?: string };

function PriceChart({ f, onOpenOp }: { f: FioFund; onOpenOp: (nr: string) => void }) {
  const d = FIO_DETAIL[f.id];
  const { kw } = kwotaFunduszu(f);
  const pierwszy = pozycja(zDaty(d.nabycia[0].wycena));
  const presety = [
    { label: '3 miesiące', od: FIO_MIESIACE.length - 4 },
    { label: '6 miesięcy', od: FIO_MIESIACE.length - 7 },
    { label: 'Od początku roku', od: FIO_MIESIACE.indexOf('I 2026') - 1 },
    { label: '12 miesięcy', od: FIO_MIESIACE.length - 13 },
    { label: 'Od pierwszego zakupu', od: Math.floor(pierwszy) },
  ].map((p) => ({ label: p.label, from: naDate(FIO_MIESIACE[Math.max(0, p.od)]), to: naDate(FIO_MIESIACE[FIO_MIESIACE.length - 1]) }));
  const [zakres, setZakres] = useState<DateRangeValue>({ ...presety[4], preset: presety[4].label });
  const [hover, setHover] = useState<number | null>(null);
  const [mark, setMark] = useState<number | null>(null);
  const [W, setW] = useState(1000);
  const box = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const el = box.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setW(Math.round(e.contentRect.width)));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const idx = (dt: Date) => FIO_MIESIACE.findIndex((m) => { const x = naDate(m); return x.getFullYear() === dt.getFullYear() && x.getMonth() === dt.getMonth(); });
  const a = Math.max(0, idx(zakres.from));
  const b = Math.max(a + 1, idx(zakres.to));
  const pts = d.ceny.slice(a, b + 1);
  /* Znaczniki na linii wyceny (miesieczne punkty); dokladna cena zakupu jest w dymku. */
  const naLinii = (xx: number) => {
    const i = Math.floor(xx);
    return d.ceny[i] + (d.ceny[Math.min(i + 1, d.ceny.length - 1)] - d.ceny[i]) * (xx - i);
  };
  const zdarzenia: Zdarzenie[] = useMemo(
    () => [
      ...d.nabycia.map((n) => ({ x: pozycja(zDaty(n.wycena)), cena: naLinii(pozycja(zDaty(n.wycena))), typ: 'Nabycie' as const, data: n.wycena, opis: `${jedn(n.units)} po ${kw(n.price)} · ${n.account}`, nr: n.nr })),
      ...(f.dywidendy?.wyplacone ?? []).map((w) => {
        const x = pozycja(zDaty(w.date));
        return { x, cena: naLinii(x), typ: 'Dywidenda' as const, data: w.date, opis: `${kw(w.kwota)} na rachunek` };
      }),
    ],
    [f, d, kw],
  ).filter((z) => z.x >= a && z.x <= b);

  const ticks = podzialki(Math.min(...pts, ...zdarzenia.map((z) => z.cena)), Math.max(...pts, ...zdarzenia.map((z) => z.cena)));
  const yMin = ticks[0];
  const yMax = ticks[ticks.length - 1];
  const x = (i: number) => PAD.l + ((i - a) / (b - a)) * (W - PAD.l - PAD.r);
  const y = (v: number) => PAD.t + (1 - (v - yMin) / (yMax - yMin || 1)) * (H - PAD.t - PAD.b);
  const linia = pts.map((v, k) => `${k ? 'L' : 'M'}${x(a + k).toFixed(1)},${y(v).toFixed(1)}`).join('');
  const pole = `${linia}L${x(b).toFixed(1)},${y(yMin)}L${x(a).toFixed(1)},${y(yMin)}Z`;
  const zmiana = pts[pts.length - 1] / pts[0] - 1;
  const h = hover !== null ? Math.min(b, Math.max(a, hover)) : null;
  const z = mark !== null ? zdarzenia[mark] : null;
  const etykieta = (i: number) => {
    const dt = naDate(FIO_MIESIACE[i]);
    return `${MIES[dt.getMonth()]} ${String(dt.getFullYear()).slice(2)}`;
  };
  const nLab = Math.min(6, b - a + 1);
  const xLab = Array.from({ length: nLab }, (_, k) => a + Math.round((k / (nLab - 1)) * (b - a)));

  return (
    <section className="corpSection">
      <div className="corpSection__head">
        <div className="corpSection__text">
          <h2 className="sectionTitle">Wycena jednostki</h2>
        </div>
        <div className="corpSection__actions">
          <DateRangeV10
            miesiace
            presety={presety}
            today={naDate(FIO_MIESIACE[FIO_MIESIACE.length - 1])}
            min={naDate(FIO_MIESIACE[0])}
            value={zakres}
            onChange={(r) => (setZakres(r), setHover(null), setMark(null))}
          />
        </div>
      </div>
      <div className="acctCard amCard amChartCard fundPrice">
        <div className="amChartHead" aria-live="polite">
          <div className="amChartHead__main">
            <span className="amStat__label">{h !== null ? `koniec ${FIO_MIESIACE[h]}` : `${FIO_MIESIACE[a]} – ${FIO_MIESIACE[b]}`}</span>
            <span className="amChartHead__val">{kw(h !== null ? d.ceny[h] : pts[pts.length - 1])}</span>
            <span className="amStat__sub">wycena jednostki</span>
          </div>
          <div className="amChartHead__side">
            <div className="amChartHead__main">
              <span className="amStat__label">Zmiana w okresie</span>
              <span className={`amChartHead__val amChartHead__val--side ${zmiana >= 0 ? 'is-pos' : 'is-neg'}`}>
                {znak(zmiana)}
                {pct1(Math.abs(zmiana * 100))}
              </span>
              <span className="amStat__sub">wyceny jednostki</span>
            </div>
          </div>
        </div>
        <div className="amChartBox" ref={box}>
          <svg
            className="amChart2"
            width={W}
            height={H}
            viewBox={`0 0 ${W} ${H}`}
            role="img"
            aria-label={`Wycena jednostki ${FIO_MIESIACE[a]} – ${FIO_MIESIACE[b]}, zmiana ${pct1(zmiana * 100)}`}
            onPointerMove={(e) => {
              const r = e.currentTarget.getBoundingClientRect();
              const fx = ((e.clientX - r.left) / r.width) * W;
              setHover(Math.round(a + ((fx - PAD.l) / (W - PAD.l - PAD.r)) * (b - a)));
            }}
            onPointerLeave={() => setHover(null)}
          >
            <defs>
              <linearGradient id="fundFill" x1="0" x2="0" y1="0" y2="1">
                <stop offset="0%" className="amChart2__stopA" />
                <stop offset="100%" className="amChart2__stopB" />
              </linearGradient>
            </defs>
            {ticks.map((t) => (
              <g key={t}>
                <line x1={PAD.l} x2={W - PAD.r} y1={y(t)} y2={y(t)} className="amChart2__grid" />
                <text x={W - PAD.r + 10} y={y(t) + 4} className="amChart2__yl">
                  {zl(t / FIO_KURS[fioWaluta(f)])}
                </text>
              </g>
            ))}
            {xLab.map((k, j) => (
              <text key={k} x={x(k)} y={H - 8} className="amChart2__xl" textAnchor={j === 0 ? 'start' : j === nLab - 1 ? 'end' : 'middle'}>
                {etykieta(k)}
              </text>
            ))}
            <g key={`${a}-${b}-${W}`} className="amChart2__lines">
              <path d={pole} fill="url(#fundFill)" />
              <path d={linia} className="amChart2__st" />
            </g>
            {h !== null && (
              <g className="amChart2__cursor">
                <line x1={x(h)} x2={x(h)} y1={PAD.t} y2={H - PAD.b} className="amChart2__vline" />
                <circle cx={x(h)} cy={y(d.ceny[h])} r={5} className="amChart2__dotSt" />
              </g>
            )}
            {zdarzenia.map((q, k) => (
              <g
                key={`${q.typ}-${q.data}`}
                className={`fundMark fundMark--${q.typ === 'Nabycie' ? 'buy' : 'div'} ${mark === k ? 'is-on' : ''}`}
                role="button"
                tabIndex={0}
                aria-label={`${q.typ} ${q.data}: ${q.opis}`}
                onPointerEnter={() => setMark(k)}
                onPointerLeave={() => setMark(null)}
                onFocus={() => setMark(k)}
                onBlur={() => setMark(null)}
                onClick={() => q.nr && onOpenOp(q.nr)}
                onKeyDown={(e) => e.key === 'Enter' && q.nr && onOpenOp(q.nr)}
              >
                <circle cx={x(q.x)} cy={y(q.cena)} r={12} className="fundMark__hit" />
                <circle cx={x(q.x)} cy={y(q.cena)} r={6} className="fundMark__dot" />
              </g>
            ))}
          </svg>
          {z && (
            <div className="amTip" style={{ left: Math.min(Math.max(x(z.x), 120), W - 160), top: Math.max(4, y(z.cena) - 96) }}>
              <span className="amTip__date">
                {z.typ} · {z.data}
              </span>
              <span className="amTip__row">{z.opis}</span>
              {z.nr && <span className="amTip__date">Zlecenie {z.nr}</span>}
            </div>
          )}
        </div>
        <div className="amLegend">
          <span>
            <i className="amDot amDot--st" />
            Wycena jednostki
          </span>
          <span>
            <i className="fundLeg fundLeg--buy" />
            Nabycie
          </span>
          {f.dywidendy && (
            <span>
              <i className="fundLeg fundLeg--div" />
              Dywidenda
            </span>
          )}
        </div>
      </div>
    </section>
  );
}

/* ------------------------------ rejestry i nabycia ------------------------------ */

function Rejestry({ f }: { f: FioFund }) {
  const d = FIO_DETAIL[f.id];
  const { kw, kwZnak } = kwotaFunduszu(f);
  const [otwarte, setOtwarte] = useState<string[]>(f.accounts.length === 1 ? [f.accounts[0].name] : []);
  const proc = (wyn: number, koszt: number) => `${znak(wyn)}${pct1(Math.abs((wyn / koszt) * 100))}`;
  const wartosc = fioValue(f);
  const koszt = fioKoszt(d);
  return (
    <section className="corpSection">
      <div className="corpSection__head">
        <div className="corpSection__text">
          <h2 className="sectionTitle">Rejestry i nabycia</h2>
        </div>
      </div>
      <div className="corpCard corpShell fioGrp fundReg">
        <div className="corpShell__inner">
          <div className="fioGrp__row fioGrp__row--head">
            <span className="table__th">Rachunek / nabycie</span>
            <span className="table__th is-right">Data wyceny</span>
            <span className="table__th is-right">Jednostki</span>
            <span className="table__th is-right">Cena nabycia</span>
            <span className="table__th is-right">Wartość bieżąca</span>
            <span className="table__th is-right">Wynik od zakupu</span>
            <span />
          </div>
          {f.accounts.map((r) => {
            const nab = d.nabycia.filter((n) => n.account === r.name);
            const k = fioKoszt(d, r.name);
            const open = otwarte.includes(r.name);
            return (
              <div className={`fioGrp__group${open ? ' is-open' : ''}`} key={r.name}>
                <button
                  type="button"
                  className="fioGrp__row fioGrp__row--class"
                  aria-expanded={open}
                  onClick={() => setOtwarte((o) => (o.includes(r.name) ? o.filter((x) => x !== r.name) : [...o, r.name]))}
                >
                  <span className="fioGrp__title">
                    <span className="fioGrp__name">{r.name}</span>
                    <span className="fioGrp__sub">
                      {nab.length} {nab.length === 1 ? 'nabycie' : 'nabycia'} · od {nab[0]?.wycena}
                    </span>
                  </span>
                  <span className="fioGrp__cell" />
                  <span className="fioGrp__cell">{jedn(r.units)}</span>
                  <span className="fioGrp__cell">{kw(k / r.units)}</span>
                  <span className="fioGrp__val">{kw(r.value)}</span>
                  <span className="fioGrp__res">
                    {proc(r.value - k, k)}
                    <span className="fioGrp__sub">{kwZnak(r.value - k)}</span>
                  </span>
                  <span className="fioGrp__chev" aria-hidden="true">
                    <ChevronDown size={16} />
                  </span>
                </button>
                {open &&
                  nab.map((n) => {
                    const kn = n.units * n.price;
                    const wn = n.units * f.price;
                    return (
                      <div className="fioGrp__row fioGrp__row--fund" key={n.nr}>
                        <span className="fioGrp__title">
                          <span className="fioGrp__fund">Nabycie {n.date}</span>
                          <span className="fioGrp__sub">Zlecenie {n.nr}</span>
                        </span>
                        <span className="fioGrp__cell">{n.wycena}</span>
                        <span className="fioGrp__cell">{jedn(n.units)}</span>
                        <span className="fioGrp__cell">{kw(n.price)}</span>
                        <span className="fioGrp__val">{kw(wn)}</span>
                        <span className="fioGrp__res">
                          {proc(wn - kn, kn)}
                          <span className="fioGrp__sub">{kwZnak(wn - kn)}</span>
                        </span>
                        <span />
                      </div>
                    );
                  })}
              </div>
            );
          })}
        </div>
        <div className="corpShell__foot">
          <div className="fioGrp__row fioGrp__row--sum">
            <span className="fioGrp__name">Razem</span>
            <span className="fioGrp__cell" />
            <span className="fioGrp__cell">{jedn(fioUnits(f))}</span>
            <span className="fioGrp__cell">{kw(koszt / fioUnits(f))}</span>
            <span className="fioGrp__val">{kw(wartosc)}</span>
            <span className="fioGrp__res">
              {proc(wartosc - koszt, koszt)}
              <span className="fioGrp__sub">{kwZnak(wartosc - koszt)}</span>
            </span>
            <span />
          </div>
        </div>
      </div>
    </section>
  );
}

/* ---------------------------------- o funduszu ---------------------------------- */

function OFunduszu({ f }: { f: FioFund }) {
  const p = FIO_DETAIL[f.id].produkt;
  const proc = (v: number) => `${znak(v)}${pct1(Math.abs(v))}`;
  const fakty: [string, string][] = [
    ['TFI', f.tfi],
    ['Subfundusz w', f.umbrella],
    ['Ryzyko (SRI)', `${f.sri} / 7`],
    ['Opłata za zarządzanie', p.oplata],
    ['Minimalna wpłata', p.minWplata],
    ['Wycena jednostek', p.wycenaCzestosc],
    ['Działa od', p.start],
  ];
  return (
    <section className="corpSection">
      <div className="corpSection__head">
        <div className="corpSection__text">
          <h2 className="sectionTitle">O funduszu</h2>
        </div>
      </div>
      <div className="corpCard">
        <div className="fundInfo">
        <div className="fundInfo__main">
          <div className="fundInfo__block">
            <span className="fundInfo__label">Polityka inwestycyjna</span>
            <p className="fundInfo__text">{p.polityka}</p>
          </div>
          <dl className="fundInfo__facts">
            {fakty.map(([l, v]) => (
              <div className="fundInfo__fact" key={l}>
                <dt>{l}</dt>
                <dd>{v}</dd>
              </div>
            ))}
          </dl>
        </div>
        <div className="fundInfo__side">
          <div className="fundInfo__returns">
            <div className="fundInfo__rRow fundInfo__rRow--head">
              <span className="table__th">Stopa zwrotu</span>
              <span className="table__th is-right">Fundusz</span>
              <span className="table__th is-right">Benchmark</span>
            </div>
            {p.stopy.map((r) => (
              <div className="fundInfo__rRow" key={r.okres}>
                <span>{r.okres}</span>
                <span className="is-right fundInfo__strong">{proc(r.fundusz)}</span>
                <span className="is-right">{proc(r.benchmark)}</span>
              </div>
            ))}
            <span className="fundInfo__bm">Benchmark: {p.benchmark}</span>
          </div>
          <div className="fundInfo__docs">
            {p.dokumenty.map((dok) => (
              <button type="button" className="btn btn--sm" key={dok}>
                <Download size={14} />
                {dok}
              </button>
            ))}
          </div>
        </div>
        </div>
      </div>
    </section>
  );
}

/* ------------------------- zlecenia w realizacji i historia ------------------------- */

type Wiersz = { id: string; date: string; type: string; detail: string; account: string; amount: string; negative?: boolean; nr?: string; status: string; sort: string };
const klucz = (d: string) => d.split('.').reverse().join('');

function Zlecenia({ f, nowe }: { f: FioFund; nowe: FioOrder[] }) {
  const lista = [...nowe, ...FIO_ORDERS].filter((o) => o.fund === f.name);
  if (lista.length === 0) return null;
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
              <span>Rachunek</span>
              <span className="is-num">Kwota</span>
              <span className="is-num">Status</span>
            </div>
            {lista.map((o) => (
              <div className="opsRow" key={o.id}>
                <span>{o.date}</span>
                <OpType type={o.type} negative={o.amount.startsWith('−')} />
                <span>{o.account}</span>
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

function Historia({ f }: { f: FioFund }) {
  const d = FIO_DETAIL[f.id];
  const { kw } = kwotaFunduszu(f);
  const wiersze: Wiersz[] = [
    ...d.nabycia.map((n) => ({
      id: n.nr,
      date: n.date,
      type: 'Nabycie jednostek',
      detail: `${jedn(n.units)} po ${kw(n.price)} · wycena ${n.wycena}`,
      account: n.account,
      amount: `−${kw(n.units * n.price)}`,
      negative: true,
      nr: n.nr,
      status: 'Rozliczone',
      sort: klucz(n.date),
    })),
    ...FIO_OPS.filter((o) => o.instrument.startsWith(f.name) && o.type !== 'Nabycie jednostek').map((o) => ({
      id: o.id,
      date: o.date,
      type: o.type,
      detail: o.type === 'Wypłata dywidendy' ? 'wypłata na rachunek' : 'jednostki po najbliższym dniu wyceny',
      account: o.account,
      amount: o.amount,
      negative: o.negative,
      status: o.status,
      sort: klucz(o.date),
    })),
  ].sort((a, b) => b.sort.localeCompare(a.sort));
  return (
    <section className="corpSection">
      <div className="corpSection__head">
        <div className="corpSection__text">
          <h2 className="sectionTitle">Historia operacji</h2>
        </div>
        <div className="corpSection__actions">
          <button type="button" className="btn">
            <Download size={14} />
            Eksport XLS
          </button>
        </div>
      </div>
      <div className="corpCard corpShell">
        <div className="corpShell__inner">
          <div className="opsTable fundOps">
            <div className="opsRow opsRow--head">
              <span>Data zlecenia</span>
              <span>Typ operacji</span>
              <span>Szczegóły</span>
              <span className="is-num">Kwota</span>
              <span className="is-num">Numer zlecenia</span>
              <span className="is-num">Status</span>
            </div>
            {wiersze.map((o) => (
              <div className="opsRow" key={o.id} id={o.nr ? `op-${o.nr}` : undefined}>
                <span>{o.date}</span>
                <OpType type={o.type} negative={o.negative} />
                <span className="opsRow__name">
                  {o.detail}
                  <span className="opsRow__sub">{o.account}</span>
                </span>
                <span className={`is-num ${o.negative ? '' : 'is-positive'}`}>{o.amount}</span>
                <span className="is-num opsRow__muted">{o.nr ?? '—'}</span>
                <span className="is-num opsRow__status">
                  <OpStatus status={o.status} />
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

export function FioFundV10({ id, onBack, onOpenFio }: { id: string; onBack: () => void; onOpenFio: () => void }) {
  const f = FIO_FUNDS.find((x) => x.id === id) ?? FIO_FUNDS[0];
  const [okno, setOkno] = useState<'odkupienie' | 'nabycie' | null>(null);
  const [nowe, setNowe] = useState<FioOrder[]>([]);
  return (
    <div className="screenOuter fioFundScreen">
      <div className="screen">
        <div className="content content--airy">
          <Breadcrumbs
            items={[
              { label: 'Portfel', onClick: onBack },
              { label: 'Aktywa', onClick: onBack },
              { label: TITLE_FIO, onClick: onOpenFio },
              { label: f.name },
            ]}
          />
          <div className="corpHead">
            <div className="corpHead__text">
              <h1 className="corpHead__title">{f.name}</h1>
              <p className="corpHead__sub">
                {f.tfi} · {f.klasa} · SRI {f.sri} · {fioWaluta(f)}
              </p>
            </div>
            <div className="corpHead__scope">
              <ZlecenieMenu onPick={setOkno} />
            </div>
          </div>
          <Summary f={f} />
          <PriceChart f={f} onOpenOp={(nr) => document.getElementById(`op-${nr}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' })} />
          <Rejestry f={f} />
          <Zlecenia f={f} nowe={nowe} />
          <OFunduszu f={f} />
          <Historia f={f} />
        </div>
      </div>
      {okno && <ZlecenieFioOkno typ={okno} fundId={f.id} onClose={() => setOkno(null)} onDone={(o) => setNowe((z) => [o, ...z])} />}
    </div>
  );
}
