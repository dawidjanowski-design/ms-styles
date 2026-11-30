import { useState } from 'react';
import type { Currency } from '../data/currencies';
import { kwota, wiersze } from '../data/corpMath';
import { CORP_ISSUERS } from '../data/corpV10';

/* Nr 12: udzial emitentow jako wykres kolowy (pierscien) — segmenty z
   przerwami, najechany segment pogrubiony z jasnym lukiem na zewnatrz,
   reszta przygaszona; obok legenda, ktora podswietla to samo. */

const R = 110; // promien srodka pierscienia
const GRUB = 34; // grubosc pierscienia
const LUK = R + GRUB / 2 + 9; // jasny luk aktywnego segmentu
const PRZERWA = 1.6; // stopnie miedzy segmentami
const C = 160; // srodek SVG

const pkt = (kat: number, r: number) => {
  const a = ((kat - 90) * Math.PI) / 180;
  return [C + r * Math.cos(a), C + r * Math.sin(a)];
};
const luk = (od: number, doK: number, r: number) => {
  const [x1, y1] = pkt(od, r);
  const [x2, y2] = pkt(doK, r);
  return `M ${x1} ${y1} A ${r} ${r} 0 ${doK - od > 180 ? 1 : 0} 1 ${x2} ${y2}`;
};
const pct = (v: number) => `${v.toFixed(1).replace('.', ',')}%`;

export function IssuerDonutV10({
  currency,
  onOpenIssuer,
}: {
  currency: Currency;
  onOpenIssuer: (issuer: string) => void;
}) {
  const [hot, setHot] = useState<string | null>(null);
  const rows = wiersze(currency, 'Emitenci')
    .filter((r) => r.value > 0)
    .sort((a, b) => b.value - a.value);
  const suma = rows.reduce((a, r) => a + r.value, 0);
  if (!suma) return null;

  let start = 0;
  const seg = rows.map((r, i) => {
    const kat = (r.value / suma) * 360;
    const s = { ...r, i, od: start + PRZERWA / 2, doK: start + kat - PRZERWA / 2, srodek: start + kat / 2, udzial: (r.value / suma) * 100 };
    start += kat;
    return s;
  });
  const aktywny = seg.find((s) => s.id === hot);
  /* Poziom dywersyfikacji z indeksu Herfindahla-Hirschmana (suma kwadratow
     udzialow): ponizej 0,10 wysoka, do 0,20 srednia, powyzej niska. */
  const hhi = seg.reduce((a, s) => a + (s.udzial / 100) ** 2, 0);
  const poziom = hhi < 0.1 ? 'wysoka' : hhi <= 0.2 ? 'średnia' : 'niska';
  const otworz = (id: string) => (CORP_ISSUERS[id] ? () => onOpenIssuer(id) : undefined);

  return (
    <section className="corpSection">
      <div className="corpSection__head">
        <div className="result__titleRow">
          <h2 className="sectionTitle">Struktura emitentów</h2>
          <span className={`divLevel divLevel--${poziom === 'wysoka' ? 'hi' : poziom === 'średnia' ? 'mid' : 'lo'}`}>
            Dywersyfikacja: {poziom}
          </span>
        </div>
      </div>
    <div className="donut" onMouseLeave={() => setHot(null)}>
      <div className="donut__chart">
        <svg viewBox="0 0 320 320" role="img" aria-label="Udział emitentów w obligacjach korporacyjnych">
          {seg.map((s) => (
            <path
              key={s.id}
              d={luk(s.od, s.doK, R)}
              className={`donut__seg donut--c${(s.i % 15) + 1} ${hot && hot !== s.id ? 'is-dim' : ''} ${hot === s.id ? 'is-hot' : ''}`}
              strokeWidth={hot === s.id ? GRUB + 6 : GRUB}
              onMouseEnter={() => setHot(s.id)}
              onClick={otworz(s.id)}
            />
          ))}
          {aktywny && (
            <path
              d={luk(aktywny.od, aktywny.doK, LUK)}
              className={`donut__halo donut--c${(aktywny.i % 15) + 1}`}
            />
          )}
          {/* Procent w segmencie tylko tam, gdzie sie miesci (od 5%). */}
          {seg
            .filter((s) => s.udzial >= 5)
            .map((s) => {
              const [x, y] = pkt(s.srodek, R);
              return (
                <text
                  key={s.id}
                  x={x}
                  y={y}
                  className={`donut__pct ${hot && hot !== s.id ? 'is-dim' : ''}`}
                  textAnchor="middle"
                  dominantBaseline="central"
                >
                  {Math.round(s.udzial)}%
                </text>
              );
            })}
        </svg>
        <div className="donut__center">
          {aktywny ? (
            <>
              <span className="donut__centerLabel">{aktywny.title}</span>
              <span className="donut__centerValue">{pct(aktywny.udzial)}</span>
              <span className="donut__centerSub">{kwota(aktywny.value, currency)}</span>
            </>
          ) : (
            <>
              <span className="donut__centerLabel">Emitenci</span>
              <span className="donut__centerValue">{rows.length}</span>
              <span className="donut__centerSub">{kwota(suma, currency)}</span>
            </>
          )}
        </div>
      </div>

      <ul className="donut__legend">
        {seg.map((s) => (
          <li key={s.id}>
            <button
              type="button"
              className={`donut__row donut--c${(s.i % 15) + 1} ${hot && hot !== s.id ? 'is-dim' : ''} ${
                CORP_ISSUERS[s.id] ? '' : 'is-static'
              }`}
              onMouseEnter={() => setHot(s.id)}
              onFocus={() => setHot(s.id)}
              onClick={otworz(s.id)}
            >
              <span className="donut__dot" />
              <span className="donut__name">{s.title}</span>
              <span className="donut__share">{pct(s.udzial)}</span>
            </button>
          </li>
        ))}
      </ul>
    </div>
    </section>
  );
}
