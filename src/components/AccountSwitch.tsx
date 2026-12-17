import { useEffect, useRef, useState } from 'react';
import { useMenuAlign } from './menuAlign';
import { Check, ChevronDown } from '../icons/Feather';

export type AccountOption = { id: string; name: string; number: string };

/* Przelacznik rachunku w naglowku: tytul ekranu ze strzalka otwiera liste rachunkow klienta
   (nazwa + numer, biezacy z ptaszkiem). Menu jak w pozostalych dropdownach: 8 px pod przyciskiem. */
export function AccountSwitch({
  current,
  options,
  onChange,
}: {
  current: AccountOption;
  options: AccountOption[];
  onChange: (id: string) => void;
}) {
  const [open, setOpen] = useState(false);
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

  return (
    <div className="acctFilter acctSwitchWrap" ref={ref}>
      <button type="button" className="acctSwitch" aria-haspopup="listbox" aria-expanded={open} onClick={() => setOpen((o) => !o)}>
        <h1 className="corpHead__title">{current.name}</h1>
        <ChevronDown size={20} className={`icon--muted acctSwitch__chev ${open ? 'is-open' : ''}`} />
      </button>
      {open && (
        <div className="acctFilter__menu acctSwitch__menu" role="listbox" aria-label="Zmień rachunek">
          {options.map((o) => (
            <button
              type="button"
              role="option"
              aria-selected={o.id === current.id}
              key={o.id}
              className={`dropV10__item ${o.id === current.id ? 'is-on' : ''}`}
              onClick={() => {
                setOpen(false);
                if (o.id !== current.id) onChange(o.id);
              }}
            >
              <span className="acctFilter__text">
                <span className="acctFilter__name">{o.name}</span>
                <span className="acctFilter__meta">{o.number}</span>
              </span>
              {o.id === current.id && <Check size={14} />}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
