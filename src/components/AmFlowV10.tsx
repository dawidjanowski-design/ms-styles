/* Nr 10–13: „Twoje srodki w okresie” — wplacony kapital kontra wartosc w czasie.
   Schodkowa linia: ile wplaciles (netto). Linia ciagla: ile jest warte.
   Pole miedzy nimi to wynik. Kropki na linii kapitalu to wplaty i wyplaty.
   Najechanie: dzien z trzema liczbami; najechanie na kropke: szczegoly operacji;
   przelacznik YTD / 1R / Od poczatku przelicza wykres. Wartosc koncowa = 168 746. */

import { useLayoutEffect, useMemo, useRef, useState } from 'react';
import { AM_STRATEGIA as S } from '../data/amV10';
import { szereg } from './AmChartV10';
import { zl } from './CashFlowV10';
import { Pills, RollText } from './ui';
import { useTelefon } from './useTelefon';

type Op = { d: Date; date: string; label: string; value: number };

const OKRESY = ['YTD', '1R', 'Od początku'] as const;
type OkresId = (typeof OKRESY)[number];

/* Operacje strategii: otwarcie 150 000 (minimum), wyplata czesciowa w 2025, doplata 01.07.2026 */
const OPS: Op[] = [
  { d: new Date(2023, 9, 2), date: '02.10.2023', label: 'Otwarcie strategii · z rachunku Główny', value: 150000 },
  { d: new Date(2025, 3, 14), date: '14.04.2025', label: 'Wypłata częściowa · na rachunek Główny', value: -45000 },
  { d: new Date(2026, 6, 1), date: S.wplata.date, label: 'Dopłata · z rachunku Główny', value: S.wplata.value },
];
const DANE: Record<OkresId, { od: Date; start: number; label: string }> = {
  YTD: { od: new Date(2025, 11, 31), start: S.start.value, label: 'od początku roku' },
  '1R': { od: new Date(2025, 10, 18), start: 110840, label: 'za ostatni rok' },
  'Od początku': { od: new Date(2023, 9, 2), start: 0, label: `od otwarcia ${S.opened}` },
};

const MIES = ['sty', 'lut', 'mar', 'kwi', 'maj', 'cze', 'lip', 'sie', 'wrz', 'paź', 'lis', 'gru'];
const dd = (d: Date) => `${String(d.getDate()).padStart(2, '0')}.${String(d.getMonth() + 1).padStart(2, '0')}.${d.getFullYear()}`;
const pln = (v: number) => `${zl(v)} PLN`;
const sgn = (v: number) => `${v >= 0 ? '+' : '−'}${pln(Math.abs(v))}`;
const tys = (v: number) => `${Math.round(v / 1000)} tys.`;
const H = 280;
const P = { l: 8, r: 64, t: 16, b: 30 };

type Pkt = { d: Date; kap: number; val: number };

/* Wartosc = wplacony kapital + wynik; wynik z indeksu jednostki strategii,
   przeskalowany tak, by na koniec dawal wartosc z naglowka (168 746 PLN). */
function policz(okres: OkresId): { pts: Pkt[]; ops: (Op & { i: number })[] } {
  const { od, start } = DANE[okres];
  const all = szereg(S.ytd / 100);
  const a = Math.max(0, all.findIndex((p) => p.d >= od));
  const dni = all.slice(a);
  const ops = OPS.filter((o) => o.d >= od);
  // „surowa” wartosc: kazdy przeplyw rosnie z indeksem od dnia operacji
  const raw = dni.map((p) => {
    let kap = start;
    let val = start * (p.st / dni[0].st);
    for (const o of ops) {
      if (o.d <= p.d) {
        const p0 = dni.find((q) => q.d >= o.d) ?? dni[0];
        kap += o.value;
        val += o.value * (p.st / p0.st);
      }
    }
    return { d: p.d, kap, val };
  });
  const last = raw[raw.length - 1];
  const k = (S.value - last.kap) / (last.val - last.kap || 1);
  const pts = raw.map((p) => ({ d: p.d, kap: p.kap, val: p.kap + (p.val - p.kap) * k }));
  return { pts, ops: ops.map((o) => ({ ...o, i: Math.max(0, pts.findIndex((p) => p.d >= o.d)) })) };
}

export function AmFlowV10({ onDodaj, onWyplac }: { onDodaj: () => void; onWyplac: () => void }) {
  const [okres, setOkres] = useState<OkresId>('YTD');
  const [hover, setHover] = useState<number | null>(null);
  const [hotOp, setHotOp] = useState<number | null>(null);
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

  const { pts, ops } = useMemo(() => policz(okres), [okres]);
  const n = pts.length;
  const vals = pts.flatMap((p) => [p.kap, p.val]);
  const lo = Math.min(...vals);
  const hi = Math.max(...vals);
  const pad = (hi - lo) * 0.08 || 1000;
  const yMin = Math.max(0, lo - pad);
  const yMax = hi + pad;
  const x = (i: number) => P.l + (i / Math.max(1, n - 1)) * (W - P.l - P.r);
  const y = (v: number) => P.t + (1 - (v - yMin) / (yMax - yMin)) * (H - P.t - P.b);

  const liniaVal = pts.map((p, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)},${y(p.val).toFixed(1)}`).join('');
  // schodki: pozioma do dnia operacji, potem pionowy skok
  const liniaKap = pts.map((p, i) => (i ? `L${x(i).toFixed(1)},${y(pts[i - 1].kap).toFixed(1)}L${x(i).toFixed(1)},${y(p.kap).toFixed(1)}` : `M${x(0)},${y(p.kap).toFixed(1)}`)).join('');
  const pole = `${liniaVal}${[...pts]
    .map((p, i) => ({ p, i }))
    .reverse()
    .map(({ p, i }) => `L${x(i).toFixed(1)},${y(p.kap).toFixed(1)}`)
    .join('')}Z`;

  const ticks = useMemo(() => {
    const step = [5000, 10000, 20000, 25000, 50000].find((s) => (yMax - yMin) / s <= 5) ?? 50000;
    const out: number[] = [];
    for (let v = Math.ceil(yMin / step) * step; v <= yMax; v += step) out.push(v);
    return out;
  }, [yMin, yMax]);
  const dlugi = n > 300;
  const nLab = W < 640 ? 3 : 6;
  const xLab = Array.from({ length: nLab }, (_, k) => Math.round((k / (nLab - 1)) * (n - 1)));

  const i = hover === null ? n - 1 : Math.min(hover, n - 1);
  const p = pts[i];
  const wynik = p.val - p.kap;
  const op = hotOp === null ? null : ops[hotOp];
  /* Telefon: bez dymka — stukniecie w znacznik wplaty/wyplaty pokazuje ja w miejscu podpisu okresu
     pod liczbami; drugie stukniecie (lub inny okres) chowa. */
  const tel = useTelefon();
  const idx = (cx: number) => {
    const r = svg.current!.getBoundingClientRect();
    const fx = ((cx - r.left) / r.width) * W;
    return Math.max(0, Math.min(n - 1, Math.round(((fx - P.l) / (W - P.l - P.r)) * (n - 1))));
  };

  return (
    <section className="corpSection">
      <div className="corpSection__head">
        <div className="corpSection__text">
          <h2 className="sectionTitle">Twoje środki w okresie</h2>
          <p className="corpHead__sub">
            {dd(pts[0].d)} – {S.end.date}
          </p>
        </div>
        <div className="corpSection__actions">
          <Pills
            items={OKRESY}
            value={okres}
            onChange={(v) => {
              setOkres(v as OkresId);
              setHover(null);
              setHotOp(null);
            }}
          />
          <span className="ft__sep" aria-hidden="true" />
          <button type="button" className="btn btn--primary" onClick={onDodaj}>
            Dodaj środki
          </button>
          <button type="button" className="btn" onClick={onWyplac}>
            Wypłać środki
          </button>
        </div>
      </div>
      {/* Liczby przewijaja sie przy zmianie okresu; pod kursorem zmieniaja sie bez animacji. */}
      <div className="acctCard amCard amCap">
        <div className="amCap__stats" aria-live="polite">
          <div className="amCap__stat">
            <span className="amStat__label">
              <i className="amCap__key amCap__key--val" />
              Wartość {hover === null ? 'dziś' : `na ${dd(p.d)}`}
            </span>
            <span className="amCap__num">{hover === null ? <RollText text={pln(p.val)} /> : pln(p.val)}</span>
          </div>
          <div className="amCap__stat">
            <span className="amStat__label">
              <i className="amCap__key amCap__key--kap" />
              Wpłacone netto
            </span>
            <span className="amCap__num">{hover === null ? <RollText text={pln(p.kap)} /> : pln(p.kap)}</span>
          </div>
          <div className="amCap__stat">
            <span className="amStat__label">
              <i className={`amCap__key amCap__key--area ${wynik < 0 ? 'is-neg' : ''}`} />
              Wynik
            </span>
            <span className={`amCap__num ${wynik >= 0 ? 'otTone--pos' : 'otTone--neg'}`}>{hover === null ? <RollText text={sgn(wynik)} /> : sgn(wynik)}</span>
          </div>
          {tel && op ? (
            <span className="amCap__hint amCap__pick">
              <span>{op.date} · {op.label}</span>
              <strong className={op.value < 0 ? 'otTone--neg' : 'otTone--pos'}>{sgn(op.value)}</strong>
            </span>
          ) : (
            <span className="amCap__hint">{hover === null ? DANE[okres].label : ' '}</span>
          )}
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
            aria-label={`Wpłacone ${pln(pts[n - 1].kap)}, wartość ${pln(pts[n - 1].val)}. Strzałki przesuwają dzień.`}
            onPointerMove={(e) => setHover(idx(e.clientX))}
            onPointerLeave={() => {
              setHover(null);
              if (!tel) setHotOp(null);
            }}
            onKeyDown={(e) => {
              const k = e.shiftKey ? 5 : 1;
              if (e.key === 'ArrowLeft') setHover(Math.max(0, (hover ?? n - 1) - k));
              else if (e.key === 'ArrowRight') setHover(Math.min(n - 1, (hover ?? n - 1) + k));
              else if (e.key === 'Escape') setHover(null);
              else return;
              e.preventDefault();
            }}
          >
            <defs>
              <linearGradient id="amCapFill" x1="0" x2="0" y1="0" y2="1">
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
            {xLab.map((k) => (
              <text key={k} x={x(k)} y={H - 8} className="amChart2__xl" textAnchor={k === 0 ? 'start' : k === n - 1 ? 'end' : 'middle'}>
                {dlugi ? `${MIES[pts[k].d.getMonth()]} ${String(pts[k].d.getFullYear()).slice(2)}` : `${pts[k].d.getDate()} ${MIES[pts[k].d.getMonth()]}`}
              </text>
            ))}
            <g key={`${okres}-${W}`} className="amChart2__lines">
              <path d={pole} fill="url(#amCapFill)" />
              <path d={liniaKap} className="amCap__kap" />
              <path d={liniaVal} className="amCap__val" />
            </g>
            {hover !== null && (
              <g>
                <line x1={x(i)} x2={x(i)} y1={P.t} y2={H - P.b} className="amChart2__vline" />
                <line x1={x(i)} x2={x(i)} y1={y(p.val)} y2={y(p.kap)} className="amCap__gap" />
                <circle cx={x(i)} cy={y(p.kap)} r={4} className="amCap__dotKap" />
                <circle cx={x(i)} cy={y(p.val)} r={5} className="amCap__dotVal" />
              </g>
            )}
            {ops.map((o, k) => (
              <g
                key={o.date}
                className={`amCap__op ${o.value < 0 ? 'is-out' : ''} ${hotOp === k ? 'is-hot' : ''}`}
                tabIndex={0}
                role="button"
                aria-label={`${o.date}: ${o.label}, ${sgn(o.value)}`}
                onPointerEnter={() => !tel && setHotOp(k)}
                onPointerLeave={() => !tel && setHotOp(null)}
                onClick={() => tel && setHotOp(hotOp === k ? null : k)}
                onFocus={() => setHotOp(k)}
                onBlur={() => setHotOp(null)}
              >
                <circle cx={x(o.i)} cy={y(pts[o.i].kap)} r={14} className="amCap__opHit" />
                <circle cx={x(o.i)} cy={y(pts[o.i].kap)} r={9} className="amCap__opDot" />
                <text x={x(o.i)} y={y(pts[o.i].kap) + 4} textAnchor="middle" className="amCap__opSign">
                  {o.value < 0 ? '−' : '+'}
                </text>
              </g>
            ))}
          </svg>
          {op && !tel && (
            <div className="amTip amCap__tip" style={{ left: Math.min(Math.max(x(op.i), 130), W - 130), top: Math.max(0, y(pts[op.i].kap) - 92) }}>
              <span className="amTip__date">{op.date}</span>
              <span>{op.label}</span>
              <strong className={op.value < 0 ? 'otTone--neg' : 'otTone--pos'}>{sgn(op.value)}</strong>
            </div>
          )}
        </div>

      </div>
    </section>
  );
}
