import { useId, type ReactNode } from 'react';

/* Pierscien struktury (telefon, nr 12-13) — wspolny dla Portfela (klasy aktywow)
   i Obligacji (emitenci). Segment to jasne pole w kolorze z pelnym kolorem na
   zewnetrznej krawedzi, jak cialo i stopka slupka w mozaice; miedzy segmentami
   waskie przerwy. Segment „pasy” (gotowka) ma jasne pole w ukosne paski.
   Kolory przychodza jako wartosci CSS (zmienne albo kolory z danych palety). */

export type RingSegment = {
  id: string;
  share: number;
  /** kolor pola (przy fillAlpha) */
  color: string;
  /** kolor krawedzi; domyslnie ten sam co pole */
  edge?: string;
  /** jasne pole w ukosne paski (gotowka) */
  hatch?: boolean;
  label?: string;
};

const C = 120;
const R = 108; // zewnetrzna krawedz
const GRUB = 30;
const PRZERWA = 1.8; // stopnie

const pkt = (kat: number, r: number) => {
  const a = ((kat - 90) * Math.PI) / 180;
  return [C + r * Math.cos(a), C + r * Math.sin(a)];
};
const luk = (od: number, doK: number, r: number) => {
  const [x1, y1] = pkt(od, r);
  const [x2, y2] = pkt(doK, r);
  return `M ${x1} ${y1} A ${r} ${r} 0 ${doK - od > 180 ? 1 : 0} 1 ${x2} ${y2}`;
};

export function RingV10({
  segments,
  hot,
  onHot,
  onTap,
  center,
  label,
  className = '',
}: {
  segments: RingSegment[];
  hot: string | null;
  onHot: (id: string | null) => void;
  onTap?: (id: string) => void;
  center: ReactNode;
  label: string;
  className?: string;
}) {
  const hatchId = `ringHatch${useId().replace(/:/g, '')}`;
  const total = segments.reduce((s, x) => s + x.share, 0);
  if (!total) return null;
  let start = 0;
  const seg = segments.map((s) => {
    const kat = (s.share / total) * 360;
    const out = { ...s, od: start + PRZERWA / 2, doK: start + kat - PRZERWA / 2 };
    start += kat;
    return out;
  });
  return (
    <div className={`ring ${className}`} onMouseLeave={() => onHot(null)}>
      <svg viewBox="0 0 240 240" role="img" aria-label={label}>
        <defs>
          <pattern id={hatchId} width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
            <rect width="7" height="7" className="ring__hatchBg" />
            <rect width="3" height="7" className="ring__hatchLine" />
          </pattern>
        </defs>
        {seg.map((s) => (
          <g
            key={s.id}
            className={`ring__seg ${hot === null ? '' : hot === s.id ? 'is-hot' : 'is-dim'}`}
            style={{ ['--seg' as string]: s.color, ['--seg-foot' as string]: s.edge ?? s.color }}
            onMouseEnter={() => onHot(s.id)}
            onClick={() => (onTap ? onTap(s.id) : onHot(hot === s.id ? null : s.id))}
            aria-label={s.label}
          >
            <path
              d={luk(s.od, s.doK, R - GRUB / 2)}
              className={s.hatch ? 'ring__body ring__body--hatch' : 'ring__body'}
              style={s.hatch ? { stroke: `url(#${hatchId})` } : undefined}
              strokeWidth={GRUB}
            />
            <path d={luk(s.od, s.doK, R - 2)} className="ring__foot" strokeWidth={4} />
          </g>
        ))}
      </svg>
      <div className="ring__center">{center}</div>
    </div>
  );
}
