import { useEffect, useRef, useState } from 'react';
import { useMenuAlign } from './menuAlign';
import { useTelefon } from './useTelefon';
import { ChevronDown, ChevronRight } from '../icons/Feather';

/* Nr 10: wybor okresu — gotowe zakresy po lewej, kalendarz po prawej.
   Zakres liczymy od dnia stanu portfela w przod (zapadalnosc to przyszlosc).
   Klik w dzien: pierwszy ustawia poczatek, drugi koniec. */

const DNI = ['Pn', 'Wt', 'Śr', 'Cz', 'Pt', 'So', 'Nd'];
const MIESIACE = [
  'Styczeń', 'Luty', 'Marzec', 'Kwiecień', 'Maj', 'Czerwiec',
  'Lipiec', 'Sierpień', 'Wrzesień', 'Październik', 'Listopad', 'Grudzień',
];

type Preset = { label: string; range: (today: Date, start: Date) => [Date, Date] };

/* W przod — przeplywy i zapadalnosc (od dnia stanu portfela). */
const PRESETS: Preset[] = [
  { label: '7 dni', range: (d) => [d, plusDni(d, 7)] },
  { label: '14 dni', range: (d) => [d, plusDni(d, 14)] },
  { label: '30 dni', range: (d) => [d, plusDni(d, 30)] },
  { label: '3 miesiące', range: (d) => [d, plusMies(d, 3)] },
  { label: '6 miesięcy', range: (d) => [d, plusMies(d, 6)] },
  { label: '12 miesięcy', range: (d) => [d, plusMies(d, 12)] },
];

/* Wstecz — historia operacji (do dnia stanu portfela). */
const PRESETS_WSTECZ: Preset[] = [
  { label: 'Ten miesiąc', range: (d) => [new Date(d.getFullYear(), d.getMonth(), 1), d] },
  { label: 'Ten kwartał', range: (d) => [new Date(d.getFullYear(), d.getMonth() - (d.getMonth() % 3), 1), d] },
  { label: 'Ten rok', range: (d) => [new Date(d.getFullYear(), 0, 1), d] },
  { label: 'Ostatnie 12 miesięcy', range: (d) => [plusDni(plusMies(d, -12), 1), d] },
  { label: 'Od początku', range: (d, start) => [start, d] },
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

export type DateRangeValue = { from: Date; to: Date; preset?: string };
type Range = DateRangeValue;

function Month({
  year,
  month,
  range,
  draftFrom,
  onPick,
  min,
  max,
}: {
  year: number;
  month: number;
  range: Range;
  draftFrom: Date | null;
  onPick: (d: Date) => void;
  min?: Date;
  max?: Date;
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
              disabled={(min && d < min && !sameDay(d, min)) || (max && d > max) || undefined}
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

/* Tryb miesieczny (analiza: wycena miesiac po miesiacu) — zamiast dni rok z 12 miesiacami. */
const RZYM = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII'];
const MIES_KROTKO = ['Sty', 'Lut', 'Mar', 'Kwi', 'Maj', 'Cze', 'Lip', 'Sie', 'Wrz', 'Paź', 'Lis', 'Gru'];
const mIdx = (d: Date) => d.getFullYear() * 12 + d.getMonth();
export const fmtMies = (d: Date) => `${RZYM[d.getMonth()]} ${d.getFullYear()}`;

function Year({ year, range, draftFrom, onPick, min, max }: { year: number; range: Range; draftFrom: Date | null; onPick: (d: Date) => void; min?: Date; max?: Date }) {
  const from = mIdx(draftFrom ?? range.from);
  const to = draftFrom ? null : mIdx(range.to);
  return (
    <div className="dateRange__month dateRange__year">
      <div className="dateRange__monthName">{year}</div>
      <div className="dateRange__grid dateRange__grid--mies">
        {MIES_KROTKO.map((m, i) => {
          const d = new Date(year, i, 1);
          const k = mIdx(d);
          const start = k === from;
          const end = to !== null && k === to;
          const inside = to !== null && k > from && k < to;
          return (
            <button
              type="button"
              key={m}
              className={`dateRange__day ${start || end ? 'is-edge' : ''} ${inside ? 'is-in' : ''} ${start && to !== null ? 'is-start' : ''} ${end ? 'is-end' : ''}`}
              disabled={(min && k < mIdx(min)) || (max && k > mIdx(max)) || undefined}
              onClick={() => onPick(d)}
            >
              {m}
            </button>
          );
        })}
      </div>
    </div>
  );
}

export function DateRangeV10({
  today,
  wstecz = false,
  start = today,
  value,
  onChange,
  presety,
  miesiace = false,
  min,
}: {
  /** wlasna lista gotowych zakresow (zamiast domyslnych w przod / wstecz) */
  presety?: { label: string; from: Date; to: Date }[];
  /** kalendarz miesiecy zamiast dni — dla danych miesiecznych (Analiza funduszy) */
  miesiace?: boolean;
  /** najwczesniejsza data do wyboru w kalendarzu */
  min?: Date;
  today: Date;
  /** zakresy wstecz od dnia stanu (historia) zamiast w przod (przeplywy) */
  wstecz?: boolean;
  /** najwczesniejsza dostepna data — „Od początku” */
  start?: Date;
  /** sterowanie z zewnatrz (filtr strony) */
  value?: DateRangeValue;
  onChange?: (r: DateRangeValue) => void;
}) {
  const presets: Preset[] = presety
    ? presety.map((p) => ({ label: p.label, range: () => [p.from, p.to] as [Date, Date] }))
    : wstecz ? PRESETS_WSTECZ : PRESETS;
  const pokaz = miesiace ? fmtMies : fmt;
  /* Telefon pokazuje jeden rok (miesiac) — startuje od roku konca zakresu. */
  const tel = useTelefon();
  const [open, setOpen] = useState(false);
  const [own, setOwn] = useState<Range>(() => {
    const p = presety ? presets[0] : wstecz ? PRESETS_WSTECZ[3] : PRESETS[5];
    const [from, to] = p.range(today, start);
    return { from, to, preset: p.label };
  });
  const range = value ?? own;
  const setRange = (r: Range) => (onChange ? onChange(r) : setOwn(r));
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
    setView(miesiace ? new Date(range.to.getFullYear() - (tel ? 0 : 1), 0, 1) : new Date(range.from.getFullYear(), range.from.getMonth(), 1));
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

  const preset = (p: Preset) => {
    const [from, to] = p.range(today, start);
    setDraft({ from, to, preset: p.label });
    setDraftFrom(null);
    if (!miesiace) setView(new Date(from.getFullYear(), from.getMonth(), 1));
  };

  const next = miesiace ? new Date(view.getFullYear() + 1, 0, 1) : new Date(view.getFullYear(), view.getMonth() + 1, 1);
  const krok = (n: number) => setView(miesiace ? new Date(view.getFullYear() + n, 0, 1) : new Date(view.getFullYear(), view.getMonth() + n, 1));
  const label = range.preset ?? `${pokaz(range.from)} – ${pokaz(range.to)}`;
  const minD = min ?? (wstecz ? start : undefined);
  const maxD = wstecz || miesiace ? today : undefined;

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
        <div className={`acctFilter__menu dateRange ${wstecz || presety ? 'dateRange--wstecz' : ''} ${miesiace ? 'dateRange--mies' : ''}`} role="dialog" aria-label="Wybierz okres">
          <div className="dateRange__body">
            <div className="dateRange__presets">
              {presets.map((p) => (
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
                  aria-label={miesiace ? 'Poprzedni rok' : 'Poprzedni miesiąc'}
                  disabled={(miesiace && minD && view.getFullYear() <= minD.getFullYear()) || undefined}
                  onClick={() => krok(-1)}
                >
                  <ChevronRight size={16} />
                </button>
                <button
                  type="button"
                  className="dateRange__arrow"
                  aria-label={miesiace ? 'Następny rok' : 'Następny miesiąc'}
                  disabled={(miesiace && maxD && next.getFullYear() >= maxD.getFullYear()) || undefined}
                  onClick={() => krok(1)}
                >
                  <ChevronRight size={16} />
                </button>
              </div>
              <div className="dateRange__months">
                {miesiace ? (
                  <>
                    <Year year={view.getFullYear()} range={draft} draftFrom={draftFrom} onPick={pick} min={minD} max={maxD} />
                    <Year year={next.getFullYear()} range={draft} draftFrom={draftFrom} onPick={pick} min={minD} max={maxD} />
                  </>
                ) : (
                  <>
                    <Month year={view.getFullYear()} month={view.getMonth()} range={draft} draftFrom={draftFrom} onPick={pick} min={minD} max={maxD} />
                    <Month year={next.getFullYear()} month={next.getMonth()} range={draft} draftFrom={draftFrom} onPick={pick} min={minD} max={maxD} />
                  </>
                )}
              </div>
            </div>
          </div>
          <div className="acctFilter__foot dateRange__foot">
            <span className="dateRange__sum">
              {draftFrom ? `${pokaz(draftFrom)} – wybierz koniec` : `${pokaz(draft.from)} – ${pokaz(draft.to)}`}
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
