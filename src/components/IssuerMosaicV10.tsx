import { useState } from 'react';
import type { Currency } from '../data/currencies';
import { kwota, odmiana, wiersze } from '../data/corpMath';
import { CORP_ISSUERS } from '../data/corpV10';
import { RingV10 } from './RingV10';

/* Nr 12: mozaika emitentow (treemap) pod karta wartosci biezacej — pole
   kafelka odpowiada wartosci pozycji. Uklad z Figmy 70:2814: kolorowa kreska
   u gory, nazwa i udzial w pierwszej linii, kwota na dole. */

type Tile = { id: string; title: string; value: number; color: number; real?: number };
type Box = Tile & { x: number; y: number; w: number; h: number };

/* Squarified treemap (Bruls i in.): kafelki ukladane w pasy wzdluz krotszego
   boku, pas rosnie, dopoki najgorsze proporcje kafelka sie poprawiaja — wychodza
   prostokaty bliskie kwadratom, najwiekszy emitent w lewym gornym rogu.
   Liczymy w jednostkach o proporcjach kontenera (W:H), wynik w procentach. */
const H = 1;
/* Szerokosc mozaiki w px (karta na pelna szerokosc) — z niej i z wysokosci
   proporcje ukladu, zeby kafelki wychodzily bliskie kwadratom. */
const SZEROKOSC = 1224;
/* Wysokosc rosnie z liczba emitentow: jeden — niski pasek, do 10 — 220 px,
   dalej +12 px na kazdego, zeby najmniejsze kafelki mialy miejsce na nazwe. */
export const wysokosc = (n: number) => (n <= 1 ? 72 : n <= 3 ? 140 : n <= 10 ? 220 : 220 + (n - 10) * 12);

function najgorszy(pas: number[], bok: number) {
  const s = pas.reduce((a, v) => a + v, 0);
  const max = Math.max(...pas);
  const min = Math.min(...pas);
  return Math.max((bok * bok * max) / (s * s), (s * s) / (bok * bok * min));
}

function uklad(tiles: Tile[], out: Box[], W: number) {
  const suma = tiles.reduce((a, t) => a + t.value, 0);
  const pola = tiles.map((t) => (t.value / suma) * W * H);
  let x = 0;
  let y = 0;
  let w = W;
  let h = H;
  let i = 0;
  while (i < tiles.length) {
    const bok = Math.min(w, h);
    const pas: number[] = [pola[i]];
    let j = i + 1;
    while (j < tiles.length && najgorszy([...pas, pola[j]], bok) <= najgorszy(pas, bok)) {
      pas.push(pola[j]);
      j++;
    }
    const s = pas.reduce((a, v) => a + v, 0);
    if (w >= h) {
      /* pas pionowy przy lewej krawedzi */
      const szer = s / h;
      let yy = y;
      pas.forEach((p, k) => {
        const wys = p / szer;
        out.push({ ...tiles[i + k], x: (x / W) * 100, y: (yy / H) * 100, w: (szer / W) * 100, h: (wys / H) * 100 });
        yy += wys;
      });
      x += szer;
      w -= szer;
    } else {
      /* pas poziomy przy gornej krawedzi */
      const wys = s / w;
      let xx = x;
      pas.forEach((p, k) => {
        const szer = p / wys;
        out.push({ ...tiles[i + k], x: (xx / W) * 100, y: (y / H) * 100, w: (szer / W) * 100, h: (wys / H) * 100 });
        xx += szer;
      });
      y += wys;
      h -= wys;
    }
    i = j;
  }
}

/* Do 20 emitentow pokazujemy wszystkich; powyzej — 20 najwiekszych + „Pozostali”. */
const TOP = 20;
const RESZTA = '__reszta';
/* Telefon: pierscien z piecioma najwiekszymi emitentami, reszta jako „Pozostali (N)”;
   do 7 emitentow kazdy ma wlasny segment. */
export const RING_TOP = 5;
export const RING_LIMIT = 7;
export const RING_REST = '__pozostali';
export function ringRows(rows: { id: string; title: string; value: number }[]) {
  if (rows.length <= RING_LIMIT) return rows;
  const reszta = rows.slice(RING_TOP);
  return [
    ...rows.slice(0, RING_TOP),
    { id: RING_REST, title: `Pozostali (${reszta.length})`, value: reszta.reduce((a, r) => a + r.value, 0) },
  ];
}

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
  const wys = wysokosc(tiles.length);
  uklad(tiles, boxes, SZEROKOSC / wys);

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
    <IssuerRing rows={rows} suma={suma} currency={currency} onOpenIssuer={onOpenIssuer} />
    <div className="mosaicWrap">
      <div
        className="mosaic"
        style={{ height: wys }}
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

export function IssuerRing({
  rows,
  suma,
  currency,
  onOpenIssuer,
}: {
  rows: { id: string; title: string; value: number }[];
  suma: number;
  currency: Currency;
  onOpenIssuer: (issuer: string) => void;
}) {
  const [hot, setHot] = useState<string | null>(null);
  const [wszyscy, setWszyscy] = useState(false);
  const pozycje = ringRows(rows);
  const reszta = rows.length > RING_LIMIT ? rows.slice(RING_TOP) : [];
  const aktywny = pozycje.find((r) => r.id === hot);
  const kolor = (id: string, i: number) => (id === RING_REST ? 'var(--ring-rest)' : `var(--ring-c${(i % RING_LIMIT) + 1})`);
  const bezGroszy = (v: number) => kwota(v, currency).replace(/,\d\d(?= )/, '');
  /* Wiersz legendy: dotkniecie podswietla segment; emitent z karta otwiera ja,
     „Pozostali” rozwija liste. */
  const wiersz = (r: { id: string; title: string; value: number }, i: number | null) => {
    const reszty = i === null;
    const link = r.id === RING_REST || Boolean(CORP_ISSUERS[r.id]);
    return (
      <button
        type="button"
        key={r.id}
        className={`ringLeg ${reszty ? 'ringLeg--sub' : ''} ${hot && !reszty && hot !== r.id ? 'is-dim' : ''}`}
        style={i === null ? undefined : { ['--seg' as string]: kolor(r.id, i) }}
        onMouseEnter={() => !reszty && setHot(r.id)}
        onFocus={() => !reszty && setHot(r.id)}
        onBlur={() => setHot(null)}
        onClick={r.id === RING_REST ? () => setWszyscy((w) => !w) : link ? () => onOpenIssuer(r.id) : undefined}
        aria-disabled={!link}
      >
        {!reszty && <span className="ringLeg__dot" />}
        <span className="ringLeg__name">{r.title}</span>
        <span className="ringLeg__share">{pct(r.value, suma)}</span>
        <span className="ringLeg__value">{bezGroszy(r.value)}</span>
      </button>
    );
  };
  return (
    <div className="issuerRingWrap">
      <RingV10
        className="issuerRing"
        label="Udział emitentów w obligacjach korporacyjnych"
        segments={pozycje.map((r, i) => ({ id: r.id, share: r.value, color: kolor(r.id, i), label: `${r.title} · ${pct(r.value, suma)}` }))}
        hot={hot}
        onHot={setHot}
        center={
          aktywny ? (
            <>
              <span className="ring__label">{aktywny.title}</span>
              <span className="ring__value">{pct(aktywny.value, suma)}</span>
              <span className="ring__sub">{bezGroszy(aktywny.value)}</span>
            </>
          ) : (
            <>
              <span className="ring__label">Emitenci</span>
              <span className="ring__value">{rows.length}</span>
              <span className="ring__sub">{bezGroszy(suma)}</span>
            </>
          )
        }
      />
      <div className="ringLegend" onMouseLeave={() => setHot(null)}>
        {pozycje.map((r, i) => wiersz(r, i))}
        {wszyscy && reszta.map((r) => wiersz(r, null))}
      </div>
      {reszta.length > 0 && (
        <button type="button" className="ringLegend__more" onClick={() => setWszyscy((w) => !w)} aria-expanded={wszyscy}>
          {wszyscy ? 'Zwiń do pierwszej piątki' : `Pokaż wszystkich (${rows.length})`}
        </button>
      )}
    </div>
  );
}
