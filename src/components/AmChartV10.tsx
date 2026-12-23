/* Nr 10–13: interaktywny wykres „Kurs strategii” (AM02).
   - okresy 1M … 3L i „Inne” (zakres zaznaczony przeciagnieciem po wykresie),
   - najechanie: linia, punkty i dymek z data, wynikiem strategii i benchmarku,
   - przeciagniecie: zmiana miedzy dwoma dniami,
   - klawiatura: strzalki przesuwaja punkt, Shift+strzalka o tydzien, Esc czysci,
   - legenda wlacza i wylacza benchmark.
   Szereg dzienny (dni robocze) liczony deterministycznie; wynik YTD zgadza sie
   z naglowkiem strategii (+4,92%). */

import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { useTelefon } from './useTelefon';
import { Switch } from './Checkbox';
import { Pills, RollText } from './ui';

export const AM_OKRESY = ['1M', '3M', '6M', 'YTD', '1R', '3L', 'Inne'] as const;
export type AmOkres = (typeof AM_OKRESY)[number];

type Pkt = { d: Date; st: number; bm: number };

const KONIEC = new Date(2026, 10, 18);
const START = new Date(2023, 9, 2); // otwarcie strategii
const MIES = ['sty', 'lut', 'mar', 'kwi', 'maj', 'cze', 'lip', 'sie', 'wrz', 'paź', 'lis', 'gru'];
const dd = (d: Date) => `${String(d.getDate()).padStart(2, '0')}.${String(d.getMonth() + 1).padStart(2, '0')}.${d.getFullYear()}`;
const pct = (v: number, z = true) => `${z && v > 0 ? '+' : ''}${(v * 100).toFixed(2).replace('.', ',').replace('-', '−')}%`;
const pp = (v: number) => `${v > 0 ? '+' : ''}${(v * 100).toFixed(2).replace('.', ',').replace('-', '−')} p.p.`;

/* Dzienne wartosci jednostki strategii i benchmarku (indeks = 1 na starcie). */
export function szereg(ytd: number): Pkt[] {
  const dni: Date[] = [];
  for (let d = new Date(START); d <= KONIEC; d.setDate(d.getDate() + 1)) {
    if (d.getDay() !== 0 && d.getDay() !== 6) dni.push(new Date(d));
  }
  let s = 20231002;
  const los = () => {
    s = (s * 1103515245 + 12345) % 2147483648;
    return s / 2147483648 - 0.5;
  };
  // zmiennosc jak w funduszach dluznych, z kilkoma spokojniejszymi i nerwowymi okresami
  const r = dni.map((_, i) => los() * 0.0042 * (1 + 0.6 * Math.sin(i / 37)) + 0.00021);
  const iYtd = dni.findIndex((d) => d.getFullYear() === 2026);
  const surowy = r.slice(iYtd).reduce((a, b) => a + b, 0);
  const korekta = (Math.log(1 + ytd) - surowy) / (dni.length - iYtd);
  let st = 1;
  let bm = 1;
  return dni.map((d, i) => {
    if (i > 0) {
      st *= Math.exp(r[i] + (i >= iYtd ? korekta : 0));
      bm *= Math.exp(0.0582 / 252 + los() * 0.0006);
    }
    return { d, st, bm };
  });
}

/* Wynik strategii i benchmarku od dnia `od` do konca szeregu — dla kaskady srodkow. */
export function amZwrot(ytd: number, od: Date): { st: number; bm: number } {
  const a = szereg(ytd / 100);
  const p0 = a.find((p) => p.d >= od) ?? a[0];
  const p1 = a[a.length - 1];
  return { st: p1.st / p0.st - 1, bm: p1.bm / p0.bm - 1 };
}

function odKiedy(o: AmOkres): Date {
  const d = new Date(KONIEC);
  if (o === '1M') d.setMonth(d.getMonth() - 1);
  if (o === '3M') d.setMonth(d.getMonth() - 3);
  if (o === '6M') d.setMonth(d.getMonth() - 6);
  if (o === 'YTD') return new Date(2025, 11, 31);
  if (o === '1R') d.setFullYear(d.getFullYear() - 1);
  if (o === '3L') return START;
  return d;
}

/* „ladne” podzialki osi w procentach */
function podzialki(min: number, max: number) {
  const zakres = max - min || 0.01;
  const krok = [0.0025, 0.005, 0.01, 0.02, 0.025, 0.05, 0.1].find((k) => zakres / k <= 5) ?? 0.1;
  const out: number[] = [];
  const a = Math.floor(min / krok + 1e-9);
  const b = Math.ceil(max / krok - 1e-9);
  for (let k = a; k <= b; k++) out.push(+(k * krok).toFixed(4));
  return out;
}

const P = { l: 8, r: 56, t: 16, b: 30 };
const H = 280;

export function AmChartV10({ ytd, benchmark }: { ytd: number; benchmark: string }) {
  const wszystko = useMemo(() => szereg(ytd / 100), [ytd]);
  const [okres, setOkres] = useState<AmOkres>('YTD');
  const [inne, setInne] = useState<[number, number] | null>(null);
  const [bmOn, setBmOn] = useState(true);
  const [hover, setHover] = useState<number | null>(null);
  const [drag, setDrag] = useState<[number, number] | null>(null);
  const [W, setW] = useState(1000);
  /* Telefon: bez dymka i bez zaznaczania zakresu — palec przesuwa punkt, a liczby nad wykresem
     pokazuja ten dzien; po puszczeniu wracaja do calego okresu. */
  const tel = useTelefon();
  const box = useRef<HTMLDivElement>(null);
  const svg = useRef<SVGSVGElement>(null);

  useLayoutEffect(() => {
    const el = box.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setW(Math.round(e.contentRect.width)));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  /* punkty okresu, wartosci liczone od pierwszego dnia (0%) */
  const pts = useMemo(() => {
    let a = 0;
    let b = wszystko.length - 1;
    if (okres === 'Inne' && inne) [a, b] = inne;
    else {
      const od = odKiedy(okres);
      a = Math.max(0, wszystko.findIndex((p) => p.d >= od) - (okres === 'YTD' || okres === '3L' ? 0 : 1));
    }
    const baza = wszystko[a];
    return wszystko.slice(a, b + 1).map((p) => ({ d: p.d, st: p.st / baza.st - 1, bm: p.bm / baza.bm - 1 }));
  }, [wszystko, okres, inne]);

  useEffect(() => {
    setHover(null);
    setDrag(null);
  }, [okres, inne]);

  const vals = pts.flatMap((p) => (bmOn ? [p.st, p.bm] : [p.st]));
  const ticks = podzialki(Math.min(0, ...vals), Math.max(0, ...vals));
  const yMin = ticks[0];
  const yMax = ticks[ticks.length - 1];
  const x = (i: number) => P.l + (i / Math.max(1, pts.length - 1)) * (W - P.l - P.r);
  const y = (v: number) => P.t + (1 - (v - yMin) / (yMax - yMin || 1)) * (H - P.t - P.b);
  const linia = (k: 'st' | 'bm') => pts.map((p, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)},${y(p[k]).toFixed(1)}`).join('');
  const pole = `${linia('st')}L${x(pts.length - 1).toFixed(1)},${y(yMin)}L${x(0).toFixed(1)},${y(yMin)}Z`;

  /* etykiety osi X — kilka rownych odstepow, format zalezny od dlugosci okresu */
  const dlugi = pts.length > 300;
  const nLab = W < 640 ? 3 : 6;
  const xLab = Array.from({ length: nLab }, (_, k) => Math.round((k / (nLab - 1)) * (pts.length - 1)));
  const etykieta = (d: Date) => (dlugi ? `${MIES[d.getMonth()]} ${String(d.getFullYear()).slice(2)}` : `${d.getDate()} ${MIES[d.getMonth()]}`);

  const idx = (clientX: number) => {
    const r = svg.current!.getBoundingClientRect();
    const fx = ((clientX - r.left) / r.width) * W;
    return Math.max(0, Math.min(pts.length - 1, Math.round(((fx - P.l) / (W - P.l - P.r)) * (pts.length - 1))));
  };

  const koniec = pts[pts.length - 1];
  const zaznacz = drag && drag[0] !== drag[1] && Math.max(...drag) < pts.length ? ([Math.min(...drag), Math.max(...drag)] as [number, number]) : null;
  const i = Math.min(hover ?? pts.length - 1, pts.length - 1);
  const p = pts[i];

  // naglowek nad wykresem: zakres zaznaczenia > punkt pod kursorem > caly okres
  let opis: { od: string; st: number; bm: number; tytul: string };
  if (zaznacz) {
    const [a, b] = zaznacz;
    const st = (1 + pts[b].st) / (1 + pts[a].st) - 1;
    const bm = (1 + pts[b].bm) / (1 + pts[a].bm) - 1;
    opis = { tytul: `${dd(pts[a].d)} – ${dd(pts[b].d)}`, od: 'zmiana w zaznaczonym zakresie', st, bm };
  } else if (hover !== null && hover < pts.length) opis = { tytul: dd(p.d), od: `od ${dd(pts[0].d)}`, st: p.st, bm: p.bm };
  else opis = { tytul: okres === 'Inne' && inne ? `${dd(pts[0].d)} – ${dd(koniec.d)}` : `${dd(pts[0].d)} – ${dd(koniec.d)}`, od: 'cały okres', st: koniec.st, bm: koniec.bm };

  const tipX = x(i);
  const tipLeft = Math.min(Math.max(tipX, 90), W - 150);
  /* Przy zmianie okresu liczby w naglowku przewijaja sie jak kwoty; przy przesuwaniu kursora
     i zaznaczaniu zakresu zmieniaja sie bez animacji, zeby nie migotaly. */
  const spokoj = hover === null && drag === null;
  const L = (t: string) => (spokoj ? <RollText text={t} /> : t);

  return (
    <section className="corpSection">
      <div className="corpSection__head">
        <h2 className="sectionTitle">Kurs strategii</h2>
        <div className="corpSection__actions">
          {/* Benchmark — przelacznik nad wykresem (zasada: sterowanie sekcji w naglowku); legenda dziala tak samo. */}
          <span className="amBmToggle">
            <span className="amBmToggle__label">Benchmark</span>
            <Switch checked={bmOn} onChange={setBmOn} label="Pokaż benchmark na wykresie" />
          </span>
          <Pills
            items={AM_OKRESY}
            value={okres}
            onChange={(v) => {
              const o = v as AmOkres;
              setDrag(null);
              setHover(null);
              if (o === 'Inne' && !inne) setInne([Math.max(0, wszystko.length - 130), wszystko.length - 1]);
              setOkres(o);
            }}
          />
        </div>
      </div>
      <div className="acctCard amCard amChartCard">
        <div className="amChartHead" aria-live="polite">
          <div className="amChartHead__main">
            <span className="amStat__label">{opis.tytul}</span>
            <span className={`amChartHead__val ${opis.st >= 0 ? 'is-pos' : 'is-neg'}`}>{L(pct(opis.st))}</span>
            <span className="amStat__sub">{opis.od}</span>
          </div>
          {bmOn && (
            <div className="amChartHead__side">
              <div className="amChartHead__main">
                <span className="amStat__label">Benchmark</span>
                <span className="amChartHead__val amChartHead__val--side">{L(pct(opis.bm))}</span>
                <span className="amStat__sub">{benchmark}</span>
              </div>
              <div className="amChartHead__main">
                <span className="amStat__label">Różnica</span>
                <span className={`amChartHead__val amChartHead__val--side ${opis.st - opis.bm >= 0 ? 'is-pos' : 'is-neg'}`}>{L(pp(opis.st - opis.bm))}</span>
                <span className="amStat__sub">{opis.od}</span>
              </div>
            </div>
          )}
        </div>

        <div className="amChartBox" ref={box}>
          <svg
            ref={svg}
            className="amChart2"
            width={W}
            height={H}
            viewBox={`0 0 ${W} ${H}`}
            role="img"
            tabIndex={0}
            aria-label={`Kurs strategii ${okres}: ${pct(koniec.st)}, benchmark ${pct(koniec.bm)}. Strzałki przesuwają punkt.`}
            onPointerMove={(e) => {
              const k = idx(e.clientX);
              setHover(k);
              if (drag && e.buttons) setDrag([drag[0], k]);
            }}
            onPointerDown={(e) => {
              const k = idx(e.clientX);
              setHover(k);
              if (tel) return;
              (e.target as Element).setPointerCapture?.(e.pointerId);
              setDrag([k, k]);
            }}
            onPointerUp={() => {
              if (tel) setHover(null);
              else if (drag && drag[0] === drag[1]) setDrag(null);
            }}
            onPointerCancel={() => {
              if (tel) setHover(null);
            }}
            onPointerLeave={(e) => {
              if (!e.buttons) setHover(null);
            }}
            onKeyDown={(e) => {
              const krok = e.shiftKey ? 5 : 1;
              if (e.key === 'ArrowLeft') setHover(Math.max(0, (hover ?? pts.length - 1) - krok));
              else if (e.key === 'ArrowRight') setHover(Math.min(pts.length - 1, (hover ?? pts.length - 1) + krok));
              else if (e.key === 'Home') setHover(0);
              else if (e.key === 'End') setHover(pts.length - 1);
              else if (e.key === 'Escape') {
                setHover(null);
                setDrag(null);
              } else return;
              e.preventDefault();
            }}
          >
            <defs>
              <linearGradient id="amFill" x1="0" x2="0" y1="0" y2="1">
                <stop offset="0%" className="amChart2__stopA" />
                <stop offset="100%" className="amChart2__stopB" />
              </linearGradient>
            </defs>
            {ticks.map((t) => (
              <g key={t}>
                <line x1={P.l} x2={W - P.r} y1={y(t)} y2={y(t)} className={t === 0 ? 'amChart2__zero' : 'amChart2__grid'} />
                <text x={W - P.r + 10} y={y(t) + 4} className="amChart2__yl">
                  {pct(t).replace(',00', '')}
                </text>
              </g>
            ))}
            {xLab.map((k) => (
              <text key={k} x={x(k)} y={H - 8} className="amChart2__xl" textAnchor={k === 0 ? 'start' : k === pts.length - 1 ? 'end' : 'middle'}>
                {etykieta(pts[k].d)}
              </text>
            ))}
            {zaznacz && <rect x={x(zaznacz[0])} width={x(zaznacz[1]) - x(zaznacz[0])} y={P.t} height={H - P.t - P.b} className="amChart2__sel" />}
            <g key={`${okres}-${inne?.join()}-${W}`} className="amChart2__lines">
              <path d={pole} fill="url(#amFill)" className="amChart2__area" />
              {bmOn && <path d={linia('bm')} className="amChart2__bm" />}
              <path d={linia('st')} className="amChart2__st" />
            </g>
            {((hover !== null && hover < pts.length) || zaznacz) && (
              <g className="amChart2__cursor">
                {(zaznacz ?? [i]).map((k) => (
                  <g key={k}>
                    <line x1={x(k)} x2={x(k)} y1={P.t} y2={H - P.b} className="amChart2__vline" />
                    {bmOn && <circle cx={x(k)} cy={y(pts[k].bm)} r={4} className="amChart2__dotBm" />}
                    <circle cx={x(k)} cy={y(pts[k].st)} r={5} className="amChart2__dotSt" />
                  </g>
                ))}
              </g>
            )}
          </svg>
          {!tel && hover !== null && hover < pts.length && !zaznacz && (
            <div className="amTip" style={{ left: tipLeft, top: Math.max(4, Math.min(y(p.st), y(bmOn ? p.bm : p.st)) - 82) }}>
              <span className="amTip__date">{dd(p.d)}</span>
              <span className="amTip__row">
                <i className="amDot amDot--st" />
                Strategia <strong>{pct(p.st)}</strong>
              </span>
              {bmOn && (
                <span className="amTip__row">
                  <i className="amDot amDot--bm" />
                  Benchmark <strong>{pct(p.bm)}</strong>
                </span>
              )}
            </div>
          )}
        </div>

        <div className="amLegend">
          <span>
            <i className="amDot amDot--st" />
            Strategia
          </span>
          <button type="button" className={`amLegend__btn ${bmOn ? '' : 'is-off'}`} aria-pressed={bmOn} onClick={() => setBmOn(!bmOn)}>
            <i className="amDot amDot--bm" />
            Benchmark · {benchmark}
          </button>
          {zaznacz ? (
            <span className="amLegend__actions">
              <button type="button" className="btn btn--sm" onClick={() => setDrag(null)}>
                Wyczyść
              </button>
              <button
                type="button"
                className="btn btn--sm"
                onClick={() => {
                  const off = wszystko.findIndex((q) => q.d.getTime() === pts[0].d.getTime());
                  setInne([off + zaznacz[0], off + zaznacz[1]]);
                  setOkres('Inne');
                  setDrag(null);
                  setHover(null);
                }}
              >
                Przybliż zakres
              </button>
            </span>
          ) : (
            <span className="amLegend__hint">Przeciągnij po wykresie, aby porównać dwa dni</span>
          )}
        </div>
      </div>
    </section>
  );
}
