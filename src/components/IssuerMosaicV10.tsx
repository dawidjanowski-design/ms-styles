import { useState } from 'react';
import type { Currency } from '../data/currencies';
import { kwota, wiersze } from '../data/corpMath';
import { CORP_ISSUERS } from '../data/corpV10';

/* Nr 12: mozaika emitentow (treemap) pod karta wartosci biezacej — pole
   kafelka odpowiada wartosci pozycji. Uklad z Figmy 70:2814: kolorowa kreska
   u gory, nazwa i udzial w pierwszej linii, kwota na dole. */

type Tile = { id: string; title: string; value: number; color: number };
type Box = Tile & { x: number; y: number; w: number; h: number };

/* Podzial binarny: lista dzieli sie na dwie grupy o mozliwie rownych sumach,
   tniemy wzdluz dluzszego boku — kafelki wychodza blisko kwadratow, a
   najwiekszy emitent laduje po lewej na cala wysokosc. */
function uklad(tiles: Tile[], x: number, y: number, w: number, h: number, out: Box[]) {
  if (tiles.length === 0) return;
  if (tiles.length === 1) {
    out.push({ ...tiles[0], x, y, w, h });
    return;
  }
  const suma = tiles.reduce((a, t) => a + t.value, 0);
  let acc = 0;
  let k = 0;
  for (; k < tiles.length - 1; k++) {
    if (acc + tiles[k].value / 2 >= suma / 2 && k > 0) break;
    acc += tiles[k].value;
  }
  const a = tiles.slice(0, k);
  const b = tiles.slice(k);
  const r = acc / suma;
  /* Szerokosc w procentach kontenera, wysokosc w jego wysokosci — porownujemy
     z poprawka na proporcje kontenera (ok. 4:1). */
  if (w * 4 >= h) {
    uklad(a, x, y, w * r, h, out);
    uklad(b, x + w * r, y, w * (1 - r), h, out);
  } else {
    uklad(a, x, y, w, h * r, out);
    uklad(b, x, y + h * r, w, h * (1 - r), out);
  }
}

export function IssuerMosaicV10({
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
  const boxes: Box[] = [];
  uklad(
    rows.map((r, i) => ({ id: r.id, title: r.title, value: r.value, color: (i % 7) + 1 })),
    0,
    0,
    100,
    100,
    boxes,
  );

  return (
    <div
      className="mosaic"
      role="list"
      aria-label="Emitenci według wartości"
      onMouseLeave={() => setHot(null)}
    >
      {boxes.map((b) => {
        const udzial = `${((b.value / suma) * 100).toFixed(1).replace('.', ',')}%`;
        /* Maly kafelek: bez kwoty, a najmniejszy tylko z udzialem w dymku. */
        const maly = b.w * b.h < 160;
        const link = Boolean(CORP_ISSUERS[b.id]);
        return (
          <button
            type="button"
            role="listitem"
            key={b.id}
            className={`mosaic__tile mosaic__tile--c${b.color} ${maly ? 'is-small' : ''}`}
            style={{ left: `${b.x}%`, top: `${b.y}%`, width: `${b.w}%`, height: `${b.h}%` }}
            aria-label={`${b.title} · ${udzial} · ${kwota(b.value, currency)}`}
            onMouseEnter={() => setHot(b.id)}
            onFocus={() => setHot(b.id)}
            onBlur={() => setHot(null)}
            onClick={link ? () => onOpenIssuer(b.id) : undefined}
            disabled={!link}
          >
            <span className="mosaic__inner">
              <span className="mosaic__top">
                <span className="mosaic__name">{b.title}</span>
                <span className="mosaic__share">{udzial}</span>
              </span>
              <span className="mosaic__value">{kwota(b.value, currency).replace(/,00(?= )/, '')}</span>
            </span>
          </button>
        );
      })}
      {/* Dymek pod kafelkiem: pelna nazwa (w malych kafelkach sie ucina),
          udzial i kwota. */}
      {(() => {
        const b = boxes.find((x) => x.id === hot);
        if (!b) return null;
        const dol = b.y + b.h > 70;
        return (
          <div
            className={`mosaicTip ${dol ? 'mosaicTip--up' : ''}`}
            role="tooltip"
            style={{
              left: `${Math.min(Math.max(b.x + b.w / 2, 12), 88)}%`,
              top: dol ? `${b.y}%` : `${b.y + b.h}%`,
            }}
          >
            <span className="mosaicTip__name">{b.title}</span>
            <span className="mosaicTip__row">
              {`${((b.value / suma) * 100).toFixed(1).replace('.', ',')}%`} · {kwota(b.value, currency)}
            </span>
          </div>
        );
      })()}
    </div>
  );
}
