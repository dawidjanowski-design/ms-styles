import { useEffect, useRef, useState } from 'react';
import { useMenuAlign } from './menuAlign';
import { ChevronDown, ChevronRight } from '../icons/Feather';

/* Nr 10: wybor okresu — gotowe zakresy po lewej, kalendarz po prawej.
   Zakres liczymy od dnia stanu portfela w przod (zapadalnosc to przyszlosc).
   Klik w dzien: pierwszy ustawia poczatek, drugi koniec. */

const DNI = ['Pn', 'Wt', 'Śr', 'Cz', 'Pt', 'So', 'Nd'];
const MIESIACE = [
  'Styczeń', 'Luty', 'Marzec', 'Kwiecień', 'Maj', 'Czerwiec',
  'Lipiec', 'Sierpień', 'Wrzesień', 'Październik', 'Listopad', 'Grudzień',
];

const PRESETS: { label: string; add: (d: Date) => Date }[] = [
  { label: '7 dni', add: (d) => plusDni(d, 7) },
  { label: '14 dni', add: (d) => plusDni(d, 14) },
  { label: '30 dni', add: (d) => plusDni(d, 30) },
  { label: '3 miesiące', add: (d) => plusMies(d, 3) },
  { label: '6 miesięcy', add: (d) => plusMies(d, 6) },
  { label: '12 miesięcy', add: (d) => plusMies(d, 12) },
];

function plusDni(d: Date, n: number) {
  const x = new Date(d);
  x.setDate(x.getDate() + n);
  return x;
}
function plusMies(d: Date, n: number) {
  const x = new Date(d);
  x.setMonth(x.getMonth() + n);
  return x;
}
const sameDay = (a: Date, b: Date) => a.toDateString() === b.toDateString();
const fmt = (d: Date) =>
  `${String(d.getDate()).padStart(2, '0')}.${String(d.getMonth() + 1).padStart(2, '0')}.${d.getFullYear()}`;

type Range = { from: Date; to: Date; preset?: string };

function Month({
  year,
  month,
  range,
  draftFrom,
  onPick,
}: {
  year: number;
  month: number;
  range: Range;
  draftFrom: Date | null;
  onPick: (d: Date) => void;
}) {
  const first = new Date(year, month, 1);
  const offset = (first.getDay() + 6) % 7;
  const days = new Date(year, month + 1, 0).getDate();
  const cells: (Date | null)[] = [
    ...Array.from({ length: offset }, () => null),
    ...Array.from({ length: days }, (_, i) => new Date(year, month, i + 1)),
  ];
  const from = draftFrom ?? range.from;
  const to = draftFrom ? null : range.to;
  return (
    <div className="dateRange__month">
      <div className="dateRange__monthName">
        {MIESIACE[month]} {year}
      </div>
      <div className="dateRange__grid">
        {DNI.map((d) => (
          <span className="dateRange__dow" key={d}>
            {d}
          </span>
        ))}
        {cells.map((d, i) => {
          if (!d) return <span key={`e${i}`} />;
          const start = sameDay(d, from);
          const end = to ? sameDay(d, to) : false;
          const inside = to ? d > from && d < to : false;
          return (
            <button
              type="button"
              key={d.getDate()}
              className={`dateRange__day ${start || end ? 'is-edge' : ''} ${inside ? 'is-in' : ''} ${
                start && to ? 'is-start' : ''
              } ${end ? 'is-end' : ''}`}
              onClick={() => onPick(d)}
            >
              {d.getDate()}
            </button>
          );
        })}
      </div>
    </div>
  );
}

export function DateRangeV10({ today }: { today: Date }) {
  const [open, setOpen] = useState(false);
  const [range, setRange] = useState<Range>({ from: today, to: plusMies(today, 12), preset: '12 miesięcy' });
  const [draft, setDraft] = useState<Range>(range);
  const [draftFrom, setDraftFrom] = useState<Date | null>(null);
  const [view, setView] = useState(new Date(today.getFullYear(), today.getMonth(), 1));
  const ref = useRef<HTMLDivElement>(null);
  useMenuAlign(ref, open);

  useEffect(() => {
    if (!open) return;
    const out = (e: MouseEvent) => !ref.current?.contains(e.target as Node) && setOpen(false);
    const key = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    document.addEventListener('mousedown', out);
    document.addEventListener('keydown', key);
    return () => {
      document.removeEventListener('mousedown', out);
      document.removeEventListener('keydown', key);
    };
  }, [open]);

  const otworz = () => {
    setDraft(range);
    setDraftFrom(null);
    setView(new Date(range.from.getFullYear(), range.from.getMonth(), 1));
    setOpen((o) => !o);
  };

  const pick = (d: Date) => {
    if (!draftFrom) {
      setDraftFrom(d);
      return;
    }
    const [a, b] = d < draftFrom ? [d, draftFrom] : [draftFrom, d];
    setDraft({ from: a, to: b });
    setDraftFrom(null);
  };

  const preset = (p: (typeof PRESETS)[number]) => {
    const r = { from: today, to: p.add(today), preset: p.label };
    setDraft(r);
    setDraftFrom(null);
    setView(new Date(today.getFullYear(), today.getMonth(), 1));
  };

  const next = new Date(view.getFullYear(), view.getMonth() + 1, 1);
  const label = range.preset ?? `${fmt(range.from)} – ${fmt(range.to)}`;

  return (
    <div className="acctFilter" ref={ref}>
      <button
        type="button"
        className="selectBtn acctFilter__btn"
        aria-haspopup="dialog"
        aria-expanded={open}
        onClick={otworz}
      >
        {label}
        <ChevronDown size={14} className="acctFilter__chev" />
      </button>
      {open && (
        <div className="acctFilter__menu dateRange" role="dialog" aria-label="Wybierz okres">
          <div className="dateRange__body">
            <div className="dateRange__presets">
              {PRESETS.map((p) => (
                <button
                  type="button"
                  key={p.label}
                  className={`dropV10__item ${draft.preset === p.label && !draftFrom ? 'is-on' : ''}`}
                  onClick={() => preset(p)}
                >
                  {p.label}
                </button>
              ))}
            </div>
            <div className="dateRange__cal">
              <div className="dateRange__nav">
                <button
                  type="button"
                  className="dateRange__arrow dateRange__arrow--prev"
                  aria-label="Poprzedni miesiąc"
                  onClick={() => setView(new Date(view.getFullYear(), view.getMonth() - 1, 1))}
                >
                  <ChevronRight size={16} />
                </button>
                <button
                  type="button"
                  className="dateRange__arrow"
                  aria-label="Następny miesiąc"
                  onClick={() => setView(next)}
                >
                  <ChevronRight size={16} />
                </button>
              </div>
              <div className="dateRange__months">
                <Month year={view.getFullYear()} month={view.getMonth()} range={draft} draftFrom={draftFrom} onPick={pick} />
                <Month year={next.getFullYear()} month={next.getMonth()} range={draft} draftFrom={draftFrom} onPick={pick} />
              </div>
            </div>
          </div>
          <div className="acctFilter__foot dateRange__foot">
            <span className="dateRange__sum">
              {draftFrom ? `${fmt(draftFrom)} – wybierz koniec` : `${fmt(draft.from)} – ${fmt(draft.to)}`}
            </span>
            <div className="dateRange__btns">
              <button type="button" className="acctFilter__link" onClick={() => setOpen(false)}>
                Anuluj
              </button>
              <button
                type="button"
                className="btn btn--primary acctFilter__done"
                disabled={Boolean(draftFrom)}
                onClick={() => {
                  setRange(draft);
                  setOpen(false);
                }}
              >
                Zastosuj
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
