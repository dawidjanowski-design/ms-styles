/* Ekran funduszu FIO (nr 13). Wejscie z wiersza funduszu w Strukturze portfela na ekranie FIO.
   Uklad jak karta emitenta w obligacjach (IssuerV10): okruszki, naglowek, karta wartosci
   i sekcje zawezone do jednego funduszu. Rozmowa z T. Milkosiem 28.12.2026: klient ma widziec,
   kiedy i po jakiej cenie kupil, numer zlecenia i dane samego produktu. */

import { useLayoutEffect, useMemo, useRef, useState } from 'react';
import { Amount, Pills, RollText } from './ui';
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
/* „Twoje srodki w okresie” jak w strategii AM (AmFlowV10): wartosc kontra wplacone netto,
   pole miedzy nimi to wynik, znaczniki na linii wplat to nabycia. Do tego przyblizenie jak
   w „Kursie strategii” (AmChartV10): przeciagniecie zaznacza zakres, „Przybliz zakres”. */
const P = { l: 8, r: 72, t: 16, b: 30 };
const H = 280;
const OKRESY = ['6M', 'YTD', '1R', 'Od początku', 'Inne'] as const;
type OkresId = (typeof OKRESY)[number];
const KONIEC = zDaty(FIO_PRICE_DATE);
const dd = (d: Date) => `${String(d.getDate()).padStart(2, '0')}.${String(d.getMonth() + 1).padStart(2, '0')}.${d.getFullYear()}`;

type Pkt = { d: Date; kap: number; val: number };
type Op = { i: number; date: string; label: string; value: number; nr: string };

function FundFlow({ f, onOpenOp }: { f: FioFund; onOpenOp: (nr: string) => void }) {
  const det = FIO_DETAIL[f.id];
  const { kw, kwZnak } = kwotaFunduszu(f);
  const k = FIO_KURS[fioWaluta(f)];
  /* Dzienne punkty od pierwszego zakupu: wycena z miesiecznej linii, jednostki i koszt z nabyc. */
  const wszystko: Pkt[] = useMemo(() => {
    const out: Pkt[] = [];
    const naLinii = (d: Date) => {
      const xx = pozycja(d);
      const i = Math.floor(xx);
      return det.ceny[i] + (det.ceny[Math.min(i + 1, det.ceny.length - 1)] - det.ceny[i]) * (xx - i);
    };
    for (let d = zDaty(det.nabycia[0].wycena); d <= KONIEC; d = new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1)) {
      if (d.getDay() === 0 || d.getDay() === 6) continue;
      const kupione = det.nabycia.filter((n) => zDaty(n.wycena) <= d);
      const units = kupione.reduce((t, n) => t + n.units, 0);
      const kap = kupione.reduce((t, n) => t + n.units * n.price, 0);
      out.push({ d, kap, val: units * (d.getTime() === KONIEC.getTime() ? f.price : naLinii(d)) });
    }
    return out;
  }, [f, det]);
  const [okres, setOkres] = useState<OkresId>('Od początku');
  const [inne, setInne] = useState<[number, number] | null>(null);
  const [hover, setHover] = useState<number | null>(null);
  const [hotOp, setHotOp] = useState<number | null>(null);
  const [drag, setDrag] = useState<[number, number] | null>(null);
  const [W, setW] = useState(1000);
  const box = useRef<HTMLDivElement>(null);
  const svg = useRef<SVGSVGElement>(null);
  useLayoutEffect(() => {
    const el = box.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setW(Math.round(e.contentRect.width)));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const [a, b] = useMemo((): [number, number] => {
    const last = wszystko.length - 1;
    if (okres === 'Inne' && inne) return inne;
    if (okres === 'Od początku' || okres === 'Inne') return [0, last];
    const od = new Date(KONIEC);
    if (okres === '6M') od.setMonth(od.getMonth() - 6);
    if (okres === '1R') od.setFullYear(od.getFullYear() - 1);
    const start = okres === 'YTD' ? new Date(KONIEC.getFullYear(), 0, 1) : od;
    return [Math.max(0, wszystko.findIndex((q) => q.d >= start)), last];
  }, [wszystko, okres, inne]);
  const pts = wszystko.slice(a, b + 1);
  const n = pts.length;
  const ops: Op[] = det.nabycia
    .map((x) => ({ i: pts.findIndex((q) => q.d >= zDaty(x.wycena)), date: x.wycena, label: `Nabycie ${jedn(x.units)} po ${kw(x.price)} · ${x.account}`, value: x.units * x.price, nr: x.nr }))
    .filter((o) => o.i > 0 || (o.i === 0 && a === 0));

  const vals = pts.flatMap((q) => [q.kap, q.val]);
  const lo = Math.min(...vals);
  const hi = Math.max(...vals);
  const pad = (hi - lo) * 0.08 || 1000;
  const yMin = Math.max(0, lo - pad);
  const yMax = hi + pad;
  const x = (i: number) => P.l + (i / Math.max(1, n - 1)) * (W - P.l - P.r);
  const y = (v: number) => P.t + (1 - (v - yMin) / (yMax - yMin)) * (H - P.t - P.b);
  const liniaVal = pts.map((q, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)},${y(q.val).toFixed(1)}`).join('');
  const liniaKap = pts.map((q, i) => (i ? `L${x(i).toFixed(1)},${y(pts[i - 1].kap).toFixed(1)}L${x(i).toFixed(1)},${y(q.kap).toFixed(1)}` : `M${x(0)},${y(q.kap).toFixed(1)}`)).join('');
  const pole = `${liniaVal}${[...pts].map((q, i) => ({ q, i })).reverse().map(({ q, i }) => `L${x(i).toFixed(1)},${y(q.kap).toFixed(1)}`).join('')}Z`;
  const krok = [1000, 2000, 5000, 10000, 20000, 25000, 50000, 100000].find((st) => (yMax - yMin) / st <= 5) ?? 100000;
  const ticks: number[] = [];
  for (let v = Math.ceil(yMin / krok) * krok; v <= yMax; v += krok) ticks.push(v);
  const tys = (v: number) => (v / k >= 1000 ? `${Math.round(v / k / 1000)} tys.` : zl(v / k));
  const nLab = 6;
  const xLab = Array.from({ length: nLab }, (_, j) => Math.round((j / (nLab - 1)) * (n - 1)));
  const etykieta = (d: Date) => (n > 300 ? `${MIES[d.getMonth()]} ${String(d.getFullYear()).slice(2)}` : `${d.getDate()} ${MIES[d.getMonth()]}`);

  const idx = (cx: number) => {
    const r = svg.current!.getBoundingClientRect();
    const fx = ((cx - r.left) / r.width) * W;
    return Math.max(0, Math.min(n - 1, Math.round(((fx - P.l) / (W - P.l - P.r)) * (n - 1))));
  };
  const zaznacz = drag && drag[0] !== drag[1] ? ([Math.min(...drag), Math.max(...drag)] as [number, number]) : null;
  const i = hover === null ? n - 1 : Math.min(hover, n - 1);
  const q = pts[i];
  let opis = { val: q.val, kap: q.kap, tytul: hover === null ? 'dziś' : `na ${dd(q.d)}` };
  if (zaznacz) opis = { val: pts[zaznacz[1]].val, kap: pts[zaznacz[1]].kap, tytul: `na ${dd(pts[zaznacz[1]].d)}` };
  const wynik = opis.val - opis.kap;
  const spokoj = hover === null && !zaznacz;
  const L = (t: string) => (spokoj ? <RollText text={t} /> : t);
  const op = hotOp === null ? null : ops[hotOp];
  const reset = () => (setHover(null), setHotOp(null), setDrag(null));

  return (
    <section className="corpSection">
      <div className="corpSection__head">
        <div className="corpSection__text">
          <h2 className="sectionTitle">Twoje środki w okresie</h2>
          <p className="corpHead__sub">
            {dd(pts[0].d)} – {dd(pts[n - 1].d)}
          </p>
        </div>
        <div className="corpSection__actions">
          <Pills
            items={OKRESY}
            value={okres}
            onChange={(v) => {
              const o = v as OkresId;
              reset();
              if (o === 'Inne' && !inne) setInne([Math.max(0, wszystko.length - 130), wszystko.length - 1]);
              setOkres(o);
            }}
          />
        </div>
      </div>
      <div className="acctCard amCard amCap">
        <div className="amCap__stats" aria-live="polite">
          <div className="amCap__stat">
            <span className="amStat__label">
              <i className="amCap__key amCap__key--val" />
              Wartość {opis.tytul}
            </span>
            <span className="amCap__num">{L(kw(opis.val))}</span>
          </div>
          <div className="amCap__stat">
            <span className="amStat__label">
              <i className="amCap__key amCap__key--kap" />
              Wpłacone
            </span>
            <span className="amCap__num">{L(kw(opis.kap))}</span>
          </div>
          <div className="amCap__stat">
            <span className="amStat__label">
              <i className={`amCap__key amCap__key--area ${wynik < 0 ? 'is-neg' : ''}`} />
              Wynik
            </span>
            <span className={`amCap__num ${wynik >= 0 ? 'otTone--pos' : 'otTone--neg'}`}>{L(kwZnak(wynik))}</span>
          </div>
          <span className="amCap__hint">{zaznacz ? `${dd(pts[zaznacz[0]].d)} – ${dd(pts[zaznacz[1]].d)}` : hover === null ? `wycena jednostki ${kw(f.price)}` : ' '}</span>
        </div>
        <div className="amChartBox" ref={box}>
          <svg
            ref={svg}
            className="amChart2 amCap__svg"
            width={W}
            height={H}
            viewBox={`0 0 ${W} ${H}`}
            role="img"
            tabIndex={0}
            aria-label={`Wpłacone ${kw(pts[n - 1].kap)}, wartość ${kw(pts[n - 1].val)}. Strzałki przesuwają dzień.`}
            onPointerMove={(e) => {
              const j = idx(e.clientX);
              setHover(j);
              if (drag && e.buttons) setDrag([drag[0], j]);
            }}
            onPointerDown={(e) => {
              if ((e.target as Element).closest('.amCap__op')) return;
              const j = idx(e.clientX);
              (e.target as Element).setPointerCapture?.(e.pointerId);
              setDrag([j, j]);
            }}
            onPointerUp={() => drag && drag[0] === drag[1] && setDrag(null)}
            onPointerLeave={(e) => {
              if (!e.buttons) setHover(null);
              setHotOp(null);
            }}
            onKeyDown={(e) => {
              const st = e.shiftKey ? 5 : 1;
              if (e.key === 'ArrowLeft') setHover(Math.max(0, (hover ?? n - 1) - st));
              else if (e.key === 'ArrowRight') setHover(Math.min(n - 1, (hover ?? n - 1) + st));
              else if (e.key === 'Escape') reset();
              else return;
              e.preventDefault();
            }}
          >
            <defs>
              <linearGradient id="fundCapFill" x1="0" x2="0" y1="0" y2="1">
                <stop offset="0%" className="amCap__stopA" />
                <stop offset="100%" className="amCap__stopB" />
              </linearGradient>
            </defs>
            {ticks.map((t) => (
              <g key={t}>
                <line x1={P.l} x2={W - P.r} y1={y(t)} y2={y(t)} className="amChart2__grid" />
                <text x={W - P.r + 10} y={y(t) + 4} className="amChart2__yl">
                  {tys(t)}
                </text>
              </g>
            ))}
            {xLab.map((j, m) => (
              <text key={j} x={x(j)} y={H - 8} className="amChart2__xl" textAnchor={m === 0 ? 'start' : m === nLab - 1 ? 'end' : 'middle'}>
                {etykieta(pts[j].d)}
              </text>
            ))}
            {zaznacz && <rect x={x(zaznacz[0])} width={x(zaznacz[1]) - x(zaznacz[0])} y={P.t} height={H - P.t - P.b} className="amChart2__sel" />}
            <g key={`${a}-${b}`} className="amChart2__lines">
              <path d={pole} fill="url(#fundCapFill)" />
              <path d={liniaKap} className="amCap__kap" />
              <path d={liniaVal} className="amCap__val" />
            </g>
            {hover !== null && !zaznacz && (
              <g>
                <line x1={x(i)} x2={x(i)} y1={P.t} y2={H - P.b} className="amChart2__vline" />
                <line x1={x(i)} x2={x(i)} y1={y(q.val)} y2={y(q.kap)} className="amCap__gap" />
                <circle cx={x(i)} cy={y(q.kap)} r={4} className="amCap__dotKap" />
                <circle cx={x(i)} cy={y(q.val)} r={5} className="amCap__dotVal" />
              </g>
            )}
            {ops.map((o, j) => (
              <g
                key={o.nr}
                className={`amCap__op ${hotOp === j ? 'is-hot' : ''}`}
                tabIndex={0}
                role="button"
                aria-label={`${o.date}: ${o.label}, ${kwZnak(o.value)}`}
                onPointerEnter={() => setHotOp(j)}
                onPointerLeave={() => setHotOp(null)}
                onFocus={() => setHotOp(j)}
                onBlur={() => setHotOp(null)}
                onClick={() => onOpenOp(o.nr)}
                onKeyDown={(e) => e.key === 'Enter' && onOpenOp(o.nr)}
              >
                <circle cx={x(o.i)} cy={y(pts[o.i].kap)} r={14} className="amCap__opHit" />
                <circle cx={x(o.i)} cy={y(pts[o.i].kap)} r={9} className="amCap__opDot" />
                <text x={x(o.i)} y={y(pts[o.i].kap) + 4} textAnchor="middle" className="amCap__opSign">
                  +
                </text>
              </g>
            ))}
          </svg>
          {op && (
            <div className="amTip amCap__tip" style={{ left: Math.min(Math.max(x(op.i), 150), W - 150), top: Math.max(0, y(pts[op.i].kap) - 108) }}>
              <span className="amTip__date">{op.date} · wycena</span>
              <span>{op.label}</span>
              <span className="amTip__date">Zlecenie {op.nr}</span>
              <strong className="otTone--pos">{kwZnak(op.value)}</strong>
            </div>
          )}
        </div>
        <div className="amLegend">
          {zaznacz ? (
            <span className="amLegend__actions">
              <button type="button" className="btn btn--sm" onClick={() => setDrag(null)}>
                Wyczyść
              </button>
              <button
                type="button"
                className="btn btn--sm"
                onClick={() => {
                  setInne([a + zaznacz[0], a + zaznacz[1]]);
                  setOkres('Inne');
                  reset();
                }}
              >
                Przybliż zakres
              </button>
            </span>
          ) : (
            <span className="amLegend__hint">Przeciągnij po wykresie, aby przybliżyć zakres</span>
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
          <FundFlow f={f} onOpenOp={(nr) => document.getElementById(`op-${nr}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' })} />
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
