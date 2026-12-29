/* Nr 13: przycisk z lista akcji — kilka akcji tego samego rodzaju pod jednym przyciskiem
   (np. „Nowe zlecenie”: Kup jednostki / Zleć odkupienie; „Dokumenty”: KID, karta, prospekt).
   Lista otwiera sie nad trescia (bez przesuwania strony), zamyka klikniecie obok i Esc.
   `primary` tylko dla glownej akcji ekranu (jeden grafitowy przycisk na ekran). */

import { useEffect, useRef, useState, type ReactNode } from 'react';
import { ChevronDown } from '../icons/Feather';
import { useMenuAlign } from './menuAlign';

export type MenuAction = { key: string; label: string; icon?: ReactNode; onSelect?: () => void };

export function MenuButtonV10({
  label,
  icon,
  items,
  primary = false,
  className = '',
}: {
  label: string;
  icon?: ReactNode;
  items: MenuAction[];
  primary?: boolean;
  /** klasa na kontenerze (szerokosc listy, RWD) */
  className?: string;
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
    <div className={`acctFilter ${className}`.trim()} ref={ref}>
      <button type="button" className={`btn${primary ? ' btn--primary' : ''}`} aria-haspopup="menu" aria-expanded={open} onClick={() => setOpen((o) => !o)}>
        {icon}
        {label}
        <ChevronDown size={14} className="acctFilter__chev" />
      </button>
      {open && (
        <div className={`acctFilter__menu dropV10 ${className ? `${className.split(' ')[0]}__menu` : ''}`.trim()} role="menu" aria-label={label}>
          {items.map((x) => (
            <button
              type="button"
              role="menuitem"
              key={x.key}
              className="dropV10__item"
              onClick={() => {
                setOpen(false);
                x.onSelect?.();
              }}
            >
              {x.icon}
              {x.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
