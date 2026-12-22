import type { ReactNode } from 'react';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Check, ChevronDown, Search } from '../icons/Feather';
import { Switch } from './Checkbox';

/* Komponenty wyboru w formularzach.

   ToggleCard — decyzja tak/nie z konsekwencja (np. „Wypłać całość”): opis po lewej,
   przelacznik po prawej. Zablokowany = przelacznik wlaczony i nieaktywny, a powod
   stoi w opisie, nie w osobnej notce.

   PickTiles — wybor jednej z 2–3 opcji rownej wagi (np. rachunek docelowy): kafelki
   obok siebie z ikona, nazwa, numerem i stopka z czasem realizacji; wybrany ma ramke
   1,5 px i znacznik w prawym gornym rogu. Przy 4+ opcjach i przy funduszach — PickList. */

export function ToggleCard({
  checked,
  onChange,
  label,
  sub,
  locked,
}: {
  checked: boolean;
  onChange: (v: boolean) => void;
  label: ReactNode;
  sub?: ReactNode;
  /** wlaczony na stale (np. wyplata czesciowa niemozliwa) */
  locked?: boolean;
}) {
  return (
    <div className={`toggleCard ${checked ? 'is-on' : ''} ${locked ? 'is-locked' : ''}`} onClick={() => !locked && onChange(!checked)}>
      <span className="toggleCard__text">
        <span className="toggleCard__label">{label}</span>
        {sub && <span className="toggleCard__sub">{sub}</span>}
      </span>
      <span onClick={(e) => e.stopPropagation()}>
        <Switch checked={checked} onChange={(v) => !locked && onChange(v)} label={typeof label === 'string' ? label : 'Przełącz'} />
      </span>
    </div>
  );
}

export type PickOption = { id: string; icon: 'konto' | 'bank'; name: ReactNode; sub?: ReactNode; foot?: ReactNode };

const Ikona = ({ rodzaj }: { rodzaj: PickOption['icon'] }) =>
  rodzaj === 'bank' ? (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M3 10 12 4l9 6" />
      <path d="M5 10v8M9.5 10v8M14.5 10v8M19 10v8" />
      <path d="M3 20h18" />
    </svg>
  ) : (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="3" y="6" width="18" height="13" rx="2.5" />
      <path d="M3 10.5h18" />
      <path d="M7 15h4" />
    </svg>
  );

export function PickTiles({ options, value, onChange, label }: { options: PickOption[]; value: string; onChange: (id: string) => void; label: string }) {
  return (
    <div className="pickTiles" role="radiogroup" aria-label={label}>
      {options.map((o) => {
        const on = o.id === value;
        return (
          <button type="button" role="radio" aria-checked={on} key={o.id} className={`pickTile ${on ? 'is-on' : ''}`} onClick={() => onChange(o.id)}>
            <span className="pickTile__top">
              <span className="pickTile__icon">
                <Ikona rodzaj={o.icon} />
              </span>
              <span className="pickTile__mark" aria-hidden="true">
                <svg width="10" height="10" viewBox="0 0 12 12">
                  <path d="M2.5 6.2 5 8.5l4.5-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </span>
            </span>
            <span className="pickTile__name">{o.name}</span>
            {o.sub && <span className="pickTile__sub">{o.sub}</span>}
            {o.foot && <span className="pickTile__foot">{o.foot}</span>}
          </button>
        );
      })}
    </div>
  );
}

/* PickList — wybor jednej z wielu opcji z dluzszym opisem (fundusze): wiersze jeden pod
   drugim, ten sam jezyk co PickTiles — biale tlo, wybrany z ramka 1,5 px, znacznik
   z ptaszkiem po prawej zamiast kolka radio po lewej; wartosc tuz przed znacznikiem. */
export type PickRow = {
  id: string;
  name: ReactNode;
  sub?: ReactNode;
  value?: ReactNode;
  /** wartosc po prawej jako opis (szara, zwykla waga) — np. numer do wplat */
  meta?: boolean;
  /** niedostepna (np. brak gotowki do wyplaty) */
  off?: boolean;
};

export function PickList({
  options,
  value,
  onChange,
  label,
  onPage,
}: {
  options: PickRow[];
  value: string;
  onChange: (id: string) => void;
  label: string;
  /** lista wprost na tle ekranu (np. wplata gotowki), nie w oknie — podkladka o ton ciemniejsza */
  onPage?: boolean;
}) {
  return (
    <div className={`pickList ${onPage ? 'pickList--page' : ''}`} role="radiogroup" aria-label={label}>
      {options.map((o) => {
        const on = o.id === value;
        return (
          <button
            type="button"
            role="radio"
            aria-checked={on}
            aria-disabled={o.off}
            key={o.id}
            className={`pickRow ${on ? 'is-on' : ''} ${o.off ? 'is-off' : ''}`}
            onClick={() => !o.off && onChange(o.id)}
          >
            <span className="pickRow__text">
              <span className="pickTile__name">{o.name}</span>
              {o.sub && <span className="pickTile__sub">{o.sub}</span>}
            </span>
            {/* Kolumna wartosci zawsze jest — bez niej znacznik przeskakuje w wierszach bez wartosci. */}
            <span className={`pickRow__value ${o.meta ? 'pickRow__value--meta' : ''}`}>{o.value}</span>
            <span className="pickTile__mark" aria-hidden="true">
              <svg width="10" height="10" viewBox="0 0 12 12">
                <path d="M2.5 6.2 5 8.5l4.5-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </span>
          </button>
        );
      })}
    </div>
  );
}

/* PickSelect — wybor z listy zwiniety do jednej karty (4+ opcje w oknie, gdy wybor to wstep do kwoty — zlecenia FIO).
   Zamkniety: karta z wybrana opcja (nazwa, opis, wartosc) i strzalka. Otwarty: lista jako
   rozwijane menu nad trescia (warstwa przy body, wiec okno nie zmienia wysokosci i nic sie
   nie przycina); zamyka ja wybor, klik obok, Esc, przewiniecie lub zmiana rozmiaru okna.
   U gory pole wyszukiwania (nazwa i opis, bez wielkosci liter i polskich znakow); strzalki
   chodza po wynikach, Enter wybiera. */
export function PickSelect({
  options,
  value,
  onChange,
  label,
  search = 'Szukaj',
  empty = 'Brak wyników dla',
}: {
  options: PickRow[];
  value: string;
  onChange: (id: string) => void;
  label: string;
  /** podpowiedz w polu wyszukiwania */
  search?: string;
  /** poczatek komunikatu, gdy nic nie pasuje */
  empty?: string;
}) {
  const [open, setOpen] = useState(false);
  const [pos, setPos] = useState<{ top: number; left: number; width: number; maxHeight: number } | null>(null);
  const btn = useRef<HTMLButtonElement>(null);
  const menu = useRef<HTMLDivElement>(null);
  const cur = options.find((o) => o.id === value) ?? options[0];
  const [q, setQ] = useState('');
  const [akt, setAkt] = useState(0);
  const norm = (t: unknown) =>
    String(t ?? '')
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/ł/g, 'l');
  const wyniki = q.trim() ? options.filter((o) => norm(`${o.name} ${o.sub}`).includes(norm(q.trim()))) : options;
  const wybierz = (o: PickRow) => {
    if (o.off) return;
    onChange(o.id);
    setOpen(false);
    btn.current?.focus();
  };

  useLayoutEffect(() => {
    if (open) {
      setQ('');
      setAkt(Math.max(0, options.findIndex((o) => o.id === value)));
    }
    if (!open || !btn.current) return;
    const r = btn.current.getBoundingClientRect();
    setPos({ top: r.bottom + 6, left: r.left, width: r.width, maxHeight: Math.max(160, window.innerHeight - r.bottom - 24) });
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const zamknij = () => setOpen(false);
    const out = (e: MouseEvent) => !btn.current?.contains(e.target as Node) && !menu.current?.contains(e.target as Node) && zamknij();
    const key = (e: KeyboardEvent) => e.key === 'Escape' && (e.stopPropagation(), zamknij());
    const scroll = (e: Event) => !menu.current?.contains(e.target as Node) && zamknij();
    document.addEventListener('mousedown', out);
    document.addEventListener('keydown', key, true);
    window.addEventListener('scroll', scroll, true);
    window.addEventListener('resize', zamknij);
    return () => {
      document.removeEventListener('mousedown', out);
      document.removeEventListener('keydown', key, true);
      window.removeEventListener('scroll', scroll, true);
      window.removeEventListener('resize', zamknij);
    };
  }, [open]);

  return (
    <div className={`pickSelect ${open ? 'is-open' : ''}`}>
      <button ref={btn} type="button" className="pickSelect__btn" aria-haspopup="listbox" aria-expanded={open} aria-label={label} onClick={() => setOpen((o) => !o)}>
        <span className="pickRow__text">
          <span className="pickTile__name">{cur.name}</span>
          {cur.sub && <span className="pickTile__sub">{cur.sub}</span>}
        </span>
        <span className={`pickRow__value ${cur.meta ? 'pickRow__value--meta' : ''}`}>{cur.value}</span>
        <span className="pickSelect__chev" aria-hidden="true">
          <ChevronDown size={16} />
        </span>
      </button>
      {open &&
        pos &&
        createPortal(
          <div ref={menu} className="pickSelect__menu" style={{ top: pos.top, left: pos.left, width: pos.width, maxHeight: pos.maxHeight }}>
            <label className="pickSelect__search">
              <Search size={16} />
              <input
                autoFocus
                type="text"
                value={q}
                placeholder={search}
                aria-label={`Szukaj: ${label}`}
                onChange={(e) => {
                  setQ(e.target.value);
                  setAkt(0);
                }}
                onKeyDown={(e) => {
                  if (e.key === 'ArrowDown') setAkt((a) => Math.min(wyniki.length - 1, a + 1));
                  else if (e.key === 'ArrowUp') setAkt((a) => Math.max(0, a - 1));
                  else if (e.key === 'Enter' && wyniki[akt]) wybierz(wyniki[akt]);
                  else return;
                  e.preventDefault();
                }}
              />
            </label>
            <div className="pickSelect__list" role="listbox" aria-label={label}>
            {wyniki.length === 0 && <div className="pickSelect__empty">{empty} „{q.trim()}”</div>}
            {wyniki.map((o, i) => {
              const on = o.id === value;
              return (
                <button
                  type="button"
                  role="option"
                  aria-selected={on}
                  aria-disabled={o.off}
                  key={o.id}
                  className={`pickSelect__item ${on ? 'is-on' : ''} ${o.off ? 'is-off' : ''} ${i === akt ? 'is-akt' : ''}`}
                  onMouseEnter={() => setAkt(i)}
                  onClick={() => wybierz(o)}
                >
                  <span className="pickRow__text">
                    <span className="pickTile__name">{o.name}</span>
                    {o.sub && <span className="pickTile__sub">{o.sub}</span>}
                  </span>
                  <span className={`pickRow__value ${o.meta ? 'pickRow__value--meta' : ''}`}>{o.value}</span>
                  <span className="pickSelect__check" aria-hidden="true">
                    {on && <Check size={16} />}
                  </span>
                </button>
              );
            })}
            </div>
          </div>,
          document.body,
        )}
    </div>
  );
}
