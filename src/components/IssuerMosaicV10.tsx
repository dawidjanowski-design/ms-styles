import { useState } from 'react';
import type { Currency } from '../data/currencies';
import { kwota, odmiana, wiersze } from '../data/corpMath';
import { CORP_ISSUERS } from '../data/corpV10';

/* Nr 12/13: mozaika emitentow pod karta wartosci biezacej — pole
   kafelka odpowiada wartosci pozycji. Uklad z Figmy 70:2814: kolorowa kreska
   u gory, nazwa i udzial w pierwszej linii, kwota na dole. */

type Tile = { id: string; title: string; value: number; color: number; real?: number };
type Box = Tile & { x: number; y: number; w: number; h: number };

/* Mozaika w rownych wierszach: emitenci malejaco, dzieleni na kolejne wiersze
   o zblizonej sumie wartosci; w wierszu szerokosc kafelka = udzial w wierszu.
   Wszystkie kafelki maja te sama wysokosc — wynik w procentach kontenera. */
export const liczbaWierszy = (n: number) => Math.min(n, n <= 2 ? 1 : n <= 6 ? 2 : 3);

function uklad(tiles: Tile[], out: Box[]) {
  const R = liczbaWierszy(tiles.length);
  const suma = tiles.reduce((a, t) => a + t.value, 0);
  let i = 0;
  let narastajaco = 0;
  for (let r = 0; r < R; r++) {
    const cel = (suma * (r + 1)) / R;
    const start = i;
    /* co najmniej jeden kafelek w wierszu i po jednym na kazdy kolejny */
    while (i < tiles.length - (R - r - 1)) {
      const t = tiles[i];
      if (i > start && r < R - 1 && narastajaco + t.value / 2 > cel) break;
      narastajaco += t.value;
      i++;
      if (r < R - 1 && narastajaco >= cel) break;
    }
    if (r === R - 1) i = tiles.length;
    const wiersz = tiles.slice(start, i);
    const s = wiersz.reduce((a, t) => a + t.value, 0);
    let x = 0;
    wiersz.forEach((t) => {
      const w = (t.value / s) * 100;
      out.push({ ...t, x, y: (r / R) * 100, w, h: 100 / R });
      x += w;
    });
  }
}

/* Do 20 emitentow pokazujemy wszystkich; powyzej — 20 najwiekszych + „Pozostali”. */
const TOP = 20;
/** wysokosc jednego wiersza mozaiki, px */
const WIERSZ = 104;
const RESZTA = '__reszta';
const pct = (v: number, suma: number) => `${((v / suma) * 100).toFixed(1).replace('.', ',')}%`;

export function IssuerMosaicV10({
  currency,
  onOpenIssuer,
}: {
  currency: Currency;
  onOpenIssuer: (issuer: string) => void;
}) {
  const [hot, setHot] = useState<string | null>(null);
  /* Przy wielu emitentach: 8 najwiekszych + kafelek „Pozostali”, ktory
     rozwija mozaike do pelnej listy. */
  const [wszyscy, setWszyscy] = useState(false);
  const rows = wiersze(currency, 'Emitenci')
    .filter((r) => r.value > 0)
    .sort((a, b) => b.value - a.value);
  const suma = rows.reduce((a, r) => a + r.value, 0);
  if (!suma) return null;
  const zwin = rows.length > TOP + 1 && !wszyscy;
  const glowni = zwin ? rows.slice(0, TOP) : rows;
  const reszta = zwin ? rows.slice(TOP) : [];
  const tiles: Tile[] = glowni.map((r, i) => ({ id: r.id, title: r.title, value: r.value, color: (i % 7) + 1 }));
  /* „Pozostali” zajmuje miejsce najmniejszego kafelka — najwiekszy emitent
     zostaje najwiekszy na mozaice. Kwota i udzial w opisie sa prawdziwe. */
  if (reszta.length)
    tiles.push({
      id: RESZTA,
      title: 'Pozostali',
      value: Math.min(reszta.reduce((a, r) => a + r.value, 0), glowni[glowni.length - 1].value * 0.9),
      real: reszta.reduce((a, r) => a + r.value, 0),
      color: 0,
    });
  /* Poziom dywersyfikacji z indeksu Herfindahla-Hirschmana (suma kwadratow
     udzialow): ponizej 0,10 wysoka, do 0,20 srednia, powyzej niska. */
  const hhi = rows.reduce((a, r) => a + (r.value / suma) ** 2, 0);
  const poziom = hhi < 0.1 ? 'wysoka' : hhi <= 0.2 ? 'średnia' : 'niska';
  const boxes: Box[] = [];
  /* „Pozostali” zawsze na koncu (prawy dolny rog), nawet gdy suma jest duza. */
  uklad(tiles, boxes);

  return (
    <section className="panel donutPanel">
      {/* Naglowek jak w Monarch/Searchable: tytul z liczba, po prawej ocena. */}
      <div className="panel__head">
        <div className="result__titleRow">
          <h2 className="sectionTitle">Struktura emitentów</h2>
          <span className="panel__meta">{odmiana(rows.length, ['emitent', 'emitentów', 'emitentów'])}</span>
        </div>
        <span className={`divLevel divLevel--${poziom === 'wysoka' ? 'hi' : poziom === 'średnia' ? 'mid' : 'lo'}`}>
          Dywersyfikacja: {poziom}
        </span>
      </div>
    <div className="mosaicWrap">
      <div
        className="mosaic"
        style={{ height: liczbaWierszy(tiles.length) * WIERSZ }}
        role="list"
        aria-label="Emitenci według wartości"
        onMouseLeave={() => setHot(null)}
      >
        {boxes.map((b) => {
          const v = b.real ?? b.value;
          const udzial = pct(v, suma);
          const maly = b.w * b.h < 700;
          const rest = b.id === RESZTA;
          /* Zaokraglamy tylko zewnetrzne rogi calej mozaiki. */
          const lewo = b.x < 0.01;
          const prawo = b.x + b.w > 99.99;
          const gora = b.y < 0.01;
          const dol = b.y + b.h > 99.99;
          const rogi = `${gora && lewo ? ' r-tl' : ''}${gora && prawo ? ' r-tr' : ''}${dol && lewo ? ' r-bl' : ''}${dol && prawo ? ' r-br' : ''}`;
          const link = rest || Boolean(CORP_ISSUERS[b.id]);
          return (
            <button
              type="button"
              role="listitem"
              key={b.id}
              className={`mosaic__tile mosaic__tile--c${b.color} ${maly ? 'is-small' : ''} ${link ? '' : 'is-static'} ${hot && hot !== b.id ? 'is-dim' : ''}${rogi}`}
              style={{ left: `${b.x}%`, top: `${b.y}%`, width: `${b.w}%`, height: `${b.h}%` }}
              aria-label={`${b.title} · ${udzial} · ${kwota(v, currency)}`}
              aria-disabled={!link}
              onMouseEnter={() => setHot(b.id)}
              onFocus={() => setHot(b.id)}
              onBlur={() => setHot(null)}
              onClick={rest ? () => setWszyscy(true) : link ? () => onOpenIssuer(b.id) : undefined}
            >
              <span className="mosaic__inner">
                <span className="mosaic__top">
                  <span className="mosaic__name">{b.title}</span>
                  <span className="mosaic__share">{udzial}</span>
                </span>
                <span className="mosaic__value">{kwota(v, currency).replace(/,00(?= )/, '')}</span>
              </span>
            </button>
          );
        })}
        {/* Dymek pod kafelkiem: pelna nazwa, udzial i kwota; przy „Pozostalych”
            lista schowanych emitentow. */}
        {(() => {
          const b = boxes.find((x) => x.id === hot);
          if (!b) return null;
          const dol = b.y + b.h > 70;
          return (
            <div
              className={`mosaicTip ${dol ? 'mosaicTip--up' : ''}`}
              role="tooltip"
              style={{
                left: `${Math.min(Math.max(b.x + b.w / 2, 14), 86)}%`,
                top: dol ? `${b.y}%` : `${b.y + b.h}%`,
              }}
            >
              <span className="mosaicTip__name">{b.title}</span>
              <span className="mosaicTip__row">
                {pct(b.real ?? b.value, suma)} · {kwota(b.real ?? b.value, currency)}
              </span>
              {b.id === RESZTA && (
                <span className="mosaicTip__list">
                  {reszta.map((r) => (
                    <span className="mosaicTip__item" key={r.id}>
                      <span>{r.title}</span>
                      <span>{pct(r.value, suma)}</span>
                    </span>
                  ))}
                  <span className="mosaicTip__hint">Kliknij, aby pokazać wszystkich</span>
                </span>
              )}
            </div>
          );
        })()}
      </div>
      {rows.length > TOP + 1 && wszyscy && (
        <button type="button" className="mosaic__less" onClick={() => setWszyscy(false)}>
          Pokaż {TOP} największych
        </button>
      )}
    </div>
    </section>
  );
}
