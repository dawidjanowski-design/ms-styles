import { useEffect, useRef, useState } from 'react';
import { useMenuAlign } from './menuAlign';
import { Check, ChevronDown } from '../icons/Feather';

/* Nr 10: pojedynczy wybor z listy — ten sam przycisk i menu co filtr
   rachunkow, tylko bez pol wyboru: zaznaczona opcja ma ptaszek. */
export function DropdownV10({
  options,
  value,
  onChange,
  label,
}: {
  options: string[];
  value: string;
  onChange: (v: string) => void;
  label: string;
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
    <div className="acctFilter" ref={ref}>
      <button
        type="button"
        className="selectBtn acctFilter__btn"
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
      >
        {value}
        <ChevronDown size={14} className="acctFilter__chev" />
      </button>
      {open && (
        <div className="acctFilter__menu dropV10" role="listbox" aria-label={label}>
          {options.map((o) => (
            <button
              type="button"
              role="option"
              aria-selected={o === value}
              key={o}
              className={`dropV10__item ${o === value ? 'is-on' : ''}`}
              onClick={() => {
                onChange(o);
                setOpen(false);
              }}
            >
              {o}
              {o === value && <Check size={14} />}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
