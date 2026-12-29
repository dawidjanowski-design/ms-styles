/* Nr 10–13: wykres wplywow — wartosc kontra wplacony kapital w czasie (wzorzec ze strategii AM).
   Schodkowa linia: ile wplacono (netto). Linia ciagla: ile jest warte. Pole miedzy nimi to wynik.
   Kropki na linii kapitalu to wplaty (+) i wyplaty (−); najechanie pokazuje operacje.
   Uzywaja go: strategia AM („Twoje srodki w okresie”) i ekran funduszu FIO.
   - stats: rzad liczb nad wykresem (AM); bez niego liczby dnia sa w dymku pod kursorem,
   - onZoom: przeciagniecie zaznacza zakres, „Przybliz zakres” jak w „Kursie strategii”. */

import { useLayoutEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { RollText } from './ui';
import { useTelefon } from './useTelefon';

export type FlowPkt = { d: Date; kap: number; val: number };
export type FlowOp = { i: number; date: string; label: string; value: number; sub?: string; onClick?: () => void };

const MIES = ['sty', 'lut', 'mar', 'kwi', 'maj', 'cze', 'lip', 'sie', 'wrz', 'paź', 'lis', 'gru'];
export const dd = (d: Date) => `${String(d.getDate()).padStart(2, '0')}.${String(d.getMonth() + 1).padStart(2, '0')}.${d.getFullYear()}`;
const P = { l: 8, r: 64, t: 16, b: 30 };

export function FlowChartV10({
  pts,
  ops,
  kw,
  kwZnak,
  tick,
  steps = [5000, 10000, 20000, 25000, 50000],
  stats = false,
  hint,
  animKey,
  gradientId = 'amCapFill',
  onZoom,
  tip,
  xLabel,
  czas = false,
  head,
}: {
  pts: FlowPkt[];
  ops: FlowOp[];
  kw: (v: number) => string;
  kwZnak: (v: number) => string;
  /** podpis osi Y */
  tick: (v: number) => string;
  /** mozliwe kroki podzialki osi Y */
  steps?: number[];
  /** rzad liczb nad wykresem (wartosc, wplacone, wynik) */
  stats?: boolean;
  /** podpis po prawej w rzedzie liczb */
  hint?: ReactNode;
  /** zmiana klucza odtwarza animacje rysowania (np. zmiana okresu) */
  animKey: string;
  gradientId?: string;
  /** przyblizenie zaznaczonego zakresu: indeksy w `pts` */
  onZoom?: (a: number, b: number) => void;
  /** wlasna zawartosc dymka pod kursorem (bez rzedu liczb); domyslnie wartosc, wplacone, wynik */
  tip?: (i: number) => ReactNode;
  /** podpis osi X */
  xLabel?: (d: Date) => string;
  /** os X wedlug dat (punkty w nierownych odstepach, np. tylko dni wyceny); domyslnie rowno co punkt */
  czas?: boolean;
  /** wlasny rzad liczb nad wykresem (zamiast wartosc / wplacone / wynik); i = punkt pod kursorem albo ostatni */
  head?: (i: number, kursor: boolean) => ReactNode;
}) {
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
  /* nowy zakres danych: bez kursora, dymka i zaznaczenia */
  const [klucz, setKlucz] = useState(animKey);
  if (klucz !== animKey) {
    setKlucz(animKey);
    setHover(null);
    setHotOp(null);
    setDrag(null);
  }

  /* Telefon: nizszy wykres rysowany w tej wysokosci (nie skalowany CSS-em), na cala szerokosc. */
  const tel = useTelefon();
  const H = tel ? 220 : 280;
  const n = pts.length;
  const vals = pts.flatMap((p) => [p.kap, p.val]);
  const lo = Math.min(...vals);
  const hi = Math.max(...vals);
  const pad = (hi - lo) * 0.08 || 1000;
  const yMin = Math.max(0, lo - pad);
  const yMax = hi + pad;
  const t0 = pts[0].d.getTime();
  const t1 = pts[n - 1].d.getTime();
  const pos = pts.map((q, k) => (czas ? (q.d.getTime() - t0) / Math.max(1, t1 - t0) : k / Math.max(1, n - 1)));
  const x = (i: number) => P.l + pos[i] * (W - P.l - P.r);
  const y = (v: number) => P.t + (1 - (v - yMin) / (yMax - yMin)) * (H - P.t - P.b);

  /* Wartosc skacze razem z kapitalem: w dniu wplaty linia wartosci tez idzie pionowo. */
  const liniaVal = pts
    .map((p, i) =>
      i && p.kap !== pts[i - 1].kap
        ? `L${x(i).toFixed(1)},${y(pts[i - 1].val).toFixed(1)}L${x(i).toFixed(1)},${y(p.val).toFixed(1)}`
        : `${i ? 'L' : 'M'}${x(i).toFixed(1)},${y(p.val).toFixed(1)}`,
    )
    .join('');
  // schodki: pozioma do dnia operacji, potem pionowy skok
  const liniaKap = pts.map((p, i) => (i ? `L${x(i).toFixed(1)},${y(pts[i - 1].kap).toFixed(1)}L${x(i).toFixed(1)},${y(p.kap).toFixed(1)}` : `M${x(0)},${y(p.kap).toFixed(1)}`)).join('');
  const pole = `${liniaVal}${[...pts]
    .map((p, i) => ({ p, i }))
    .reverse()
    .map(({ p, i }) => (i && p.kap !== pts[i - 1].kap ? `L${x(i).toFixed(1)},${y(p.kap).toFixed(1)}L${x(i).toFixed(1)},${y(pts[i - 1].kap).toFixed(1)}` : `L${x(i).toFixed(1)},${y(p.kap).toFixed(1)}`))
    .join('')}Z`;

  const ticks = useMemo(() => {
    const step = steps.find((s) => (yMax - yMin) / s <= 5) ?? steps[steps.length - 1];
    const out: number[] = [];
    for (let v = Math.ceil(yMin / step) * step; v <= yMax; v += step) out.push(v);
    return out;
  }, [yMin, yMax, steps]);
  const dlugi = n > 300;
  const nLab = W < 640 ? 3 : 6;
  const xLab = czas
    ? Array.from({ length: nLab }, (_, k) => {
        const f = k / (nLab - 1);
        let best = 0;
        pos.forEach((v, j) => {
          if (Math.abs(v - f) < Math.abs(pos[best] - f)) best = j;
        });
        return best;
      }).filter((v, k, all) => all.indexOf(v) === k)
    : Array.from({ length: nLab }, (_, k) => Math.round((k / (nLab - 1)) * (n - 1)));

  const zaznacz = drag && drag[0] !== drag[1] ? ([Math.min(...drag), Math.max(...drag)] as [number, number]) : null;
  const i = hover === null ? n - 1 : Math.min(hover, n - 1);
  const p = pts[i];
  const wynik = p.val - p.kap;
  const op = hotOp === null ? null : ops[hotOp];
  /* Telefon: bez dymka — stukniecie w znacznik wplaty/wyplaty pokazuje ja w miejscu podpisu okresu
     pod liczbami; drugie stukniecie (lub inny okres) chowa. */
  const idx = (cx: number) => {
    const r = svg.current!.getBoundingClientRect();
    const fx = ((cx - r.left) / r.width) * W;
    const f = (fx - P.l) / (W - P.l - P.r);
    if (!czas) return Math.max(0, Math.min(n - 1, Math.round(f * (n - 1))));
    /* najblizszy punkt; z dwoch w tym samym dniu (przed i po nabyciu) — ten po */
    let best = 0;
    pos.forEach((v, k) => {
      if (Math.abs(v - f) <= Math.abs(pos[best] - f)) best = k;
    });
    return best;
  };
  const tipX = Math.min(Math.max(x(i), 130), W - 130);

  return (
    <div className="acctCard amCard amCap">
      {/* Liczby przewijaja sie przy zmianie okresu; pod kursorem zmieniaja sie bez animacji. */}
      {head && (
        <div className="amCap__stats" aria-live="polite">
          {head(i, hover !== null)}
        </div>
      )}
      {stats && !head && (
        <div className="amCap__stats" aria-live="polite">
          <div className="amCap__stat">
            <span className="amStat__label">
              <i className="amCap__key amCap__key--val" />
              Wartość {hover === null ? 'dziś' : `na ${dd(p.d)}`}
            </span>
            <span className="amCap__num">{hover === null ? <RollText text={kw(p.val)} /> : kw(p.val)}</span>
          </div>
          <div className="amCap__stat">
            <span className="amStat__label">
              <i className="amCap__key amCap__key--kap" />
              Wpłacone netto
            </span>
            <span className="amCap__num">{hover === null ? <RollText text={kw(p.kap)} /> : kw(p.kap)}</span>
          </div>
          <div className="amCap__stat">
            <span className="amStat__label">
              <i className={`amCap__key amCap__key--area ${wynik < 0 ? 'is-neg' : ''}`} />
              Wynik
            </span>
            <span className={`amCap__num ${wynik >= 0 ? 'otTone--pos' : 'otTone--neg'}`}>{hover === null ? <RollText text={kwZnak(wynik)} /> : kwZnak(wynik)}</span>
          </div>
          {tel && op ? (
            <span className="amCap__hint amCap__pick">
              <span>
                {op.date} · {op.label}
              </span>
              <strong className={op.value < 0 ? 'otTone--neg' : 'otTone--pos'}>{kwZnak(op.value)}</strong>
            </span>
          ) : (
            <span className="amCap__hint">{hover === null ? hint : ' '}</span>
          )}
        </div>
      )}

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
            const k = idx(e.clientX);
            setHover(k);
            if (onZoom && drag && e.buttons) setDrag([drag[0], k]);
          }}
          onPointerDown={(e) => {
            if (!onZoom || tel || (e.target as Element).closest('.amCap__op')) return;
            const k = idx(e.clientX);
            (e.target as Element).setPointerCapture?.(e.pointerId);
            setDrag([k, k]);
          }}
          onPointerUp={() => {
            if (drag && drag[0] === drag[1]) setDrag(null);
          }}
          onPointerLeave={(e) => {
            if (!e.buttons) setHover(null);
            if (!tel) setHotOp(null);
          }}
          onKeyDown={(e) => {
            const k = e.shiftKey ? 5 : 1;
            if (e.key === 'ArrowLeft') setHover(Math.max(0, (hover ?? n - 1) - k));
            else if (e.key === 'ArrowRight') setHover(Math.min(n - 1, (hover ?? n - 1) + k));
            else if (e.key === 'Escape') {
              setHover(null);
              setDrag(null);
            } else return;
            e.preventDefault();
          }}
        >
          <defs>
            <linearGradient id={gradientId} x1="0" x2="0" y1="0" y2="1">
              <stop offset="0%" className="amCap__stopA" />
              <stop offset="100%" className="amCap__stopB" />
            </linearGradient>
          </defs>
          {ticks.map((t) => (
            <g key={t}>
              <line x1={P.l} x2={W - P.r} y1={y(t)} y2={y(t)} className="amChart2__grid" />
              <text x={W - P.r + 10} y={y(t) + 4} className="amChart2__yl">
                {tick(t)}
              </text>
            </g>
          ))}
          {xLab.map((k) => (
            <text key={k} x={x(k)} y={H - 8} className="amChart2__xl" textAnchor={k === 0 ? 'start' : k === n - 1 ? 'end' : 'middle'}>
              {xLabel ? xLabel(pts[k].d) : dlugi ? `${MIES[pts[k].d.getMonth()]} ${String(pts[k].d.getFullYear()).slice(2)}` : `${pts[k].d.getDate()} ${MIES[pts[k].d.getMonth()]}`}
            </text>
          ))}
          {zaznacz && <rect x={x(zaznacz[0])} width={x(zaznacz[1]) - x(zaznacz[0])} y={P.t} height={H - P.t - P.b} className="amChart2__sel" />}
          <g key={`${animKey}-${W}`} className="amChart2__lines">
            <path d={pole} fill={`url(#${gradientId})`} />
            <path d={liniaKap} className="amCap__kap" />
            <path d={liniaVal} className="amCap__val" />
          </g>
          {hover !== null && !zaznacz && (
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
              aria-label={`${o.date}: ${o.label}, ${kwZnak(o.value)}`}
              onPointerEnter={() => !tel && setHotOp(k)}
              onPointerLeave={() => !tel && setHotOp(null)}
              onClick={() => (tel && !o.onClick ? setHotOp(hotOp === k ? null : k) : o.onClick?.())}
              onKeyDown={(e) => e.key === 'Enter' && o.onClick?.()}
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
          <div className="amTip amCap__tip" style={{ left: Math.min(Math.max(x(op.i), 130), W - 130), top: Math.max(0, y(pts[op.i].kap) - (op.sub ? 112 : 92)) }}>
            <span className="amTip__date">{op.date}</span>
            <span>{op.label}</span>
            {op.sub && <span className="amTip__date">{op.sub}</span>}
            <strong className={op.value < 0 ? 'otTone--neg' : 'otTone--pos'}>{kwZnak(op.value)}</strong>
          </div>
        )}
        {/* Bez rzedu liczb: liczby dnia w dymku pod kursorem. */}
        {!stats && !head && !tel && hover !== null && !op && !zaznacz && (
          <div className="amTip" style={{ left: tipX, top: Math.max(0, Math.min(y(p.val), y(p.kap)) - 104) }}>
            {tip ? tip(i) : (
            <>
            <span className="amTip__date">{dd(p.d)}</span>
            <span className="amTip__row">
              Wartość <strong>{kw(p.val)}</strong>
            </span>
            <span className="amTip__row">
              Wpłacone <strong>{kw(p.kap)}</strong>
            </span>
            <span className="amTip__row">
              Wynik <strong>{kwZnak(wynik)}</strong>
            </span>
            </>
            )}
          </div>
        )}
      </div>

      {onZoom && (
        <div className="amLegend">
          <span>
            <i className="amCap__key amCap__key--val" />
            Wartość
          </span>
          <span>
            <i className="amCap__key amCap__key--kap" />
            Wpłacone
          </span>
          <span>
            <i className="amCap__key amCap__key--area" />
            Wynik
          </span>
          {zaznacz ? (
            <span className="amLegend__actions">
              <button type="button" className="btn btn--sm" onClick={() => setDrag(null)}>
                Wyczyść
              </button>
              <button
                type="button"
                className="btn btn--sm"
                onClick={() => {
                  onZoom(zaznacz[0], zaznacz[1]);
                  setDrag(null);
                  setHover(null);
                }}
              >
                Przybliż zakres
              </button>
            </span>
          ) : (
            <span className="amLegend__hint">Przeciągnij po wykresie, aby przybliżyć zakres</span>
          )}
        </div>
      )}
    </div>
  );
}
