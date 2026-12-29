/* Nr 10–13: „Twoje srodki w okresie” — wplacony kapital kontra wartosc w czasie.
   Schodkowa linia: ile wplaciles (netto). Linia ciagla: ile jest warte.
   Pole miedzy nimi to wynik. Kropki na linii kapitalu to wplaty i wyplaty.
   Najechanie: dzien z trzema liczbami; najechanie na kropke: szczegoly operacji;
   przelacznik YTD / 1R / Od poczatku przelicza wykres. Wartosc koncowa = 168 746. */

import { useMemo, useState } from 'react';
import { AM_STRATEGIA as S } from '../data/amV10';
import { szereg } from './AmChartV10';
import { zl } from './CashFlowV10';
import { Pills } from './ui';
import { FlowChartV10, dd } from './FlowChartV10';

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

const pln = (v: number) => `${zl(v)} PLN`;
const sgn = (v: number) => `${v >= 0 ? '+' : '−'}${pln(Math.abs(v))}`;
const tys = (v: number) => `${Math.round(v / 1000)} tys.`;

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
  const { pts, ops } = useMemo(() => policz(okres), [okres]);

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
          <Pills items={OKRESY} value={okres} onChange={(v) => setOkres(v as OkresId)} />
          <span className="ft__sep" aria-hidden="true" />
          <button type="button" className="btn btn--primary" onClick={onDodaj}>
            Dodaj środki
          </button>
          <button type="button" className="btn" onClick={onWyplac}>
            Wypłać środki
          </button>
        </div>
      </div>
      <FlowChartV10 pts={pts} ops={ops} kw={pln} kwZnak={sgn} tick={tys} stats hint={DANE[okres].label} animKey={okres} />
    </section>
  );
}
