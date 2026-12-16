/* Nr 10–13: „Twoje srodki w okresie” jako wykres kaskadowy.
   Stan poczatkowy → + wplaty → + wynik → − wyplaty → stan koncowy.
   Najechanie: dymek ze szczegolami; klik we wplaty/wyplaty rozwija liste operacji;
   przelacznik okresu nad karta przelicza slupki z animacja. */

import { useMemo, useState } from 'react';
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

type Bar = { id: string; label: string; from: number; to: number; kind: 'stan' | 'wpl' | 'wyn' | 'wyp'; sign: string; amount: number };

export function AmFlowV10({ onDodaj, onWyplac }: { onDodaj: () => void; onWyplac: () => void }) {
  const [okres, setOkres] = useState<OkresId>('YTD');
  const [hot, setHot] = useState<string | null>(null);
  const [lista, setLista] = useState<'wpl' | 'wyp' | null>(null);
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
  const max = Math.max(...bars.map((b) => Math.max(b.from, b.to)));
  const szczegol = (b: Bar) => {
    if (b.id === 'start') return [o.start ? `wartość na ${o.od}` : `strategia otwarta ${S.opened}`];
    if (b.id === 'end') return [`wartość na ${S.end.date}`];
    if (b.id === 'wyn') return [`po opłatach · benchmark ${pct(zw.bm)}`];
    const ops = b.id === 'wpl' ? o.wplaty : o.wyplaty;
    if (!ops.length) return ['brak w tym okresie'];
    return [ops.length === 1 ? `${ops[0].date} · ${ops[0].label.split(' · ')[0].toLowerCase()}` : `${ops.length} operacje · ${ops.map((x) => x.date).join(', ')}`];
  };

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
      <div className="acctCard amBridge" onMouseLeave={() => setHot(null)}>
        {bars.map((b) => {
          const pusty = b.amount === 0;
          const klik = (b.kind === 'wpl' || b.kind === 'wyp') && !pusty;
          const otw = lista === b.kind;
          const lo = Math.min(b.from, b.to) / max;
          const len = Math.abs(b.to - b.from) / max;
          const ops = b.kind === 'wpl' ? o.wplaty : b.kind === 'wyp' ? o.wyplaty : [];
          const sub = szczegol(b).filter((t) => !t.startsWith('kliknij'));
          return (
            <div key={b.id} className={`amBridge__item ${b.id === 'end' ? 'is-end' : ''}`}>
              <button
                type="button"
                className={`amBridge__row amBridge__row--${b.kind} ${pusty ? 'is-empty' : ''} ${hot && hot !== b.id ? 'is-dim' : ''} ${klik ? 'is-click' : ''}`}
                aria-expanded={klik ? otw : undefined}
                onMouseEnter={() => setHot(b.id)}
                onFocus={() => setHot(b.id)}
                onClick={() => klik && setLista(otw ? null : (b.kind as 'wpl' | 'wyp'))}
              >
                <span className="amBridge__text">
                  <span className="amBridge__label">
                    {b.label}
                    {klik && <ChevronDown size={14} className={`amBridge__chev ${otw ? 'is-open' : ''}`} />}
                  </span>
                  <span className="amBridge__sub">{sub[0]}</span>
                </span>
                <span className="amBridge__track" aria-hidden="true">
                  <span className="amBridge__bar" style={{ left: `${lo * 100}%`, width: `${Math.max(len * 100, pusty ? 0 : 0.8)}%` }} />
                </span>
                <span className="amBridge__amt">
                  <span className={`amBridge__val ${b.kind === 'wyn' ? (wynik >= 0 ? 'otTone--pos' : 'otTone--neg') : ''}`}>
                    {pusty ? '0,00 PLN' : `${b.sign}${pln(b.amount)}`}
                  </span>
                  {b.kind === 'wyn' && <span className="amBridge__sub">{pct(zw.st)}</span>}
                </span>
              </button>
              {otw && (
                <div className="amBridge__ops">
                  {ops.map((x) => (
                    <div className="amBridge__op" key={x.date}>
                      <span className="amBridge__date">{x.date}</span>
                      <span>{x.label}</span>
                      <strong>
                        {b.kind === 'wpl' ? '+' : '−'}
                        {pln(x.value)}
                      </strong>
                    </div>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}
