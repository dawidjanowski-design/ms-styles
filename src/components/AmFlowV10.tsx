/* Nr 10–13: „Twoje srodki w okresie” jako wykres kaskadowy.
   Stan poczatkowy → + wplaty → + wynik → − wyplaty → stan koncowy.
   Najechanie: dymek ze szczegolami; klik we wplaty/wyplaty rozwija liste operacji;
   przelacznik okresu nad karta przelicza slupki z animacja. */

import { useLayoutEffect, useMemo, useRef, useState } from 'react';
import { AM_STRATEGIA as S } from '../data/amV10';
import { amZwrot } from './AmChartV10';
import { zl } from './CashFlowV10';
import { Pills } from './ui';
import { ChevronDown } from '../icons/Feather';

type Op = { date: string; label: string; value: number };
type Okres = { od: string; start: number; wplaty: Op[]; wyplaty: Op[]; zwrotOd: Date; opis: string };

const OKRESY = ['YTD', '1R', 'Od początku'] as const;
type OkresId = (typeof OKRESY)[number];

/* Wplaty i wyplaty strategii — otwarcie 150 000 (minimum), wyplata czesciowa w 2025,
   doplata 01.07.2026. Stany na poczatek okresu dopasowane do wyniku z wykresu kursu. */
const OPS_WPL: (Op & { d: Date })[] = [
  { d: new Date(2023, 9, 2), date: '02.10.2023', label: 'Otwarcie strategii · z rachunku Główny', value: 150000 },
  { d: new Date(2026, 6, 1), date: S.wplata.date, label: 'Dopłata · z rachunku Główny', value: S.wplata.value },
];
const OPS_WYP: (Op & { d: Date })[] = [{ d: new Date(2025, 3, 14), date: '14.04.2025', label: 'Wypłata częściowa · na rachunek Główny', value: 45000 }];

const DANE: Record<OkresId, Okres> = {
  YTD: { od: S.start.date, start: S.start.value, zwrotOd: new Date(2025, 11, 31), opis: 'od początku roku', wplaty: [], wyplaty: [] },
  '1R': { od: '18.11.2025', start: 110840, zwrotOd: new Date(2025, 10, 18), opis: 'za ostatni rok', wplaty: [], wyplaty: [] },
  'Od początku': { od: S.opened, start: 0, zwrotOd: new Date(2023, 9, 2), opis: `od otwarcia ${S.opened}`, wplaty: [], wyplaty: [] },
};
for (const k of OKRESY) {
  const od = DANE[k].zwrotOd;
  DANE[k].wplaty = OPS_WPL.filter((o) => o.d >= od);
  DANE[k].wyplaty = OPS_WYP.filter((o) => o.d >= od);
}

const pln = (v: number) => `${zl(v)} PLN`;
const pct = (v: number) => `${v >= 0 ? '+' : '−'}${Math.abs(v * 100).toFixed(2).replace('.', ',')}%`;
const H = 260;
const P = { t: 34, b: 44 };

type Bar = { id: string; label: string; from: number; to: number; kind: 'stan' | 'wpl' | 'wyn' | 'wyp'; sign: string; amount: number };

export function AmFlowV10({ onDodaj, onWyplac }: { onDodaj: () => void; onWyplac: () => void }) {
  const [okres, setOkres] = useState<OkresId>('YTD');
  const [hot, setHot] = useState<string | null>(null);
  const [lista, setLista] = useState<'wpl' | 'wyp' | null>(null);
  const [W, setW] = useState(1000);
  const box = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const el = box.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setW(Math.round(e.contentRect.width)));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const o = DANE[okres];
  const wpl = o.wplaty.reduce((a, x) => a + x.value, 0);
  const wyp = o.wyplaty.reduce((a, x) => a + x.value, 0);
  const wynik = S.value - o.start - wpl + wyp;
  const zw = useMemo(() => amZwrot(S.ytd, o.zwrotOd), [o.zwrotOd]);

  const bars: Bar[] = [
    { id: 'start', label: 'Stan początkowy', from: 0, to: o.start, kind: 'stan', sign: '', amount: o.start },
    { id: 'wpl', label: 'Wpłaty', from: o.start, to: o.start + wpl, kind: 'wpl', sign: '+', amount: wpl },
    { id: 'wyn', label: 'Wynik z inwestycji', from: o.start + wpl, to: o.start + wpl + wynik, kind: 'wyn', sign: wynik >= 0 ? '+' : '−', amount: Math.abs(wynik) },
    { id: 'wyp', label: 'Wypłaty', from: o.start + wpl + wynik - wyp, to: o.start + wpl + wynik, kind: 'wyp', sign: '−', amount: wyp },
    { id: 'end', label: 'Stan końcowy', from: 0, to: S.value, kind: 'stan', sign: '', amount: S.value },
  ];
  const max = Math.max(...bars.map((b) => Math.max(b.from, b.to))) * 1.04;
  const y = (v: number) => P.t + (1 - v / max) * (H - P.t - P.b);
  const kol = W / bars.length;
  const bw = Math.min(120, kol * 0.56);
  const bx = (i: number) => i * kol + (kol - bw) / 2;

  const szczegol = (b: Bar) => {
    if (b.id === 'start') return [`${o.start ? `wartość na ${o.od}` : `strategia otwarta ${S.opened}`}`];
    if (b.id === 'end') return [`wartość na ${S.end.date}`, `${pct(S.value / Math.max(1, o.start + wpl - wyp) - 1)} względem wpłaconego kapitału`];
    if (b.id === 'wyn') return [`stopa zwrotu ${pct(zw.st)} ${o.opis}`, `benchmark ${pct(zw.bm)} · różnica ${((zw.st - zw.bm) * 100).toFixed(2).replace('.', ',').replace('-', '−')} p.p.`, 'po opłatach'];
    const ops = b.id === 'wpl' ? o.wplaty : o.wyplaty;
    if (!ops.length) return [b.id === 'wpl' ? 'brak wpłat w tym okresie' : 'brak wypłat w tym okresie'];
    return [...ops.map((x) => `${x.date} · ${pln(x.value)}`), 'kliknij, aby zobaczyć szczegóły'];
  };

  const h = bars.find((b) => b.id === hot);
  const hi = h ? bars.indexOf(h) : -1;

  return (
    <section className="corpSection">
      <div className="corpSection__head">
        <div className="corpSection__text">
          <h2 className="sectionTitle">Twoje środki w okresie</h2>
          <p className="corpHead__sub">
            {o.od} – {S.end.date}
          </p>
        </div>
        <div className="corpSection__actions">
          <Pills
            items={OKRESY}
            value={okres}
            onChange={(v) => {
              setOkres(v as OkresId);
              setLista(null);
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
      <div className="acctCard amCard">
        <div className="amWfSum">
          <span>
            Saldo {S.value - o.start >= 0 ? 'urosło' : 'spadło'} o <strong>{pln(Math.abs(S.value - o.start))}</strong>
          </span>
          <span className="amWfSum__eq">
            = wpłaty <strong>{pln(wpl)}</strong> {wynik >= 0 ? '+' : '−'} wynik <strong className={wynik >= 0 ? 'otTone--pos' : 'otTone--neg'}>{pln(Math.abs(wynik))}</strong> − wypłaty <strong>{pln(wyp)}</strong>
          </span>
        </div>
        <div className="amWfBox" ref={box} onMouseLeave={() => setHot(null)}>
          <svg className="amWf" width={W} height={H} viewBox={`0 0 ${W} ${H}`} role="list" aria-label="Zmiana środków w okresie">
            <line x1={0} x2={W} y1={y(0)} y2={y(0)} className="amWf__base" />
            {bars.slice(0, -1).map((b, i) => {
              const top = b.kind === 'wyp' ? b.from : b.to;
              return <line key={`c${b.id}`} x1={bx(i) + bw} x2={bx(i + 1)} y1={y(top)} y2={y(top)} className="amWf__link" style={{ transition: 'all .5s cubic-bezier(.22,1,.36,1)' }} />;
            })}
            {bars.map((b, i) => {
              const lo = Math.min(b.from, b.to);
              const hiV = Math.max(b.from, b.to);
              const pusty = b.amount === 0;
              const klik = b.kind === 'wpl' || b.kind === 'wyp';
              return (
                <g
                  key={b.id}
                  role="listitem"
                  tabIndex={0}
                  aria-label={`${b.label}: ${b.sign}${pln(b.amount)}`}
                  className={`amWf__bar amWf__bar--${b.kind} ${pusty ? 'is-empty' : ''} ${hot && hot !== b.id ? 'is-dim' : ''} ${klik && !pusty ? 'is-click' : ''} ${lista === b.kind ? 'is-open' : ''}`}
                  onMouseEnter={() => setHot(b.id)}
                  onFocus={() => setHot(b.id)}
                  onBlur={() => setHot(null)}
                  onClick={() => klik && !pusty && setLista(lista === b.kind ? null : (b.kind as 'wpl' | 'wyp'))}
                  onKeyDown={(e) => e.key === 'Enter' && klik && !pusty && setLista(lista === b.kind ? null : (b.kind as 'wpl' | 'wyp'))}
                >
                  <rect x={bx(i) - 6} width={bw + 12} y={P.t - 26} height={H - P.t - P.b + 26} className="amWf__hit" />
                  <rect x={bx(i)} width={bw} rx={6} style={{ y: y(hiV), height: Math.max(pusty ? 2 : 3, y(lo) - y(hiV)) }} className="amWf__rect" />
                  <text x={bx(i) + bw / 2} y={y(hiV) - 10} className="amWf__val" textAnchor="middle">
                    {pusty ? '0' : b.sign}
                    {pusty ? '' : zl(b.amount).replace(/,00$/, '')}
                  </text>
                  <text x={bx(i) + bw / 2} y={H - 18} className="amWf__lab" textAnchor="middle">
                    {b.label}
                  </text>
                </g>
              );
            })}
          </svg>
          {h && (
            <div
              className="amTip amWfTip"
              style={
                bx(hi) + bw + 320 < W
                  ? { left: bx(hi) + bw + 12, top: Math.max(0, y(Math.max(h.from, h.to)) - 6) }
                  : { right: W - bx(hi) + 12, top: Math.max(0, y(Math.max(h.from, h.to)) - 6) }
              }
            >
              <span className="amTip__date">
                {h.label} · {h.amount ? h.sign : ''}
                {pln(h.amount)}
              </span>
              {szczegol(h).map((t) => (
                <span key={t}>{t}</span>
              ))}
            </div>
          )}
        </div>
        {lista && (
          <div className="amWfList">
            <div className="amWfList__head">
              <span className="amStat__label">{lista === 'wpl' ? 'Wpłaty' : 'Wypłaty'} w okresie</span>
              <button type="button" className="amWfList__x" onClick={() => setLista(null)}>
                Zwiń <ChevronDown size={14} />
              </button>
            </div>
            {(lista === 'wpl' ? o.wplaty : o.wyplaty).map((x) => (
              <div className="amWfList__row" key={x.date}>
                <span className="amWfList__date">{x.date}</span>
                <span>{x.label}</span>
                <strong>
                  {lista === 'wpl' ? '+' : '−'}
                  {pln(x.value)}
                </strong>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
