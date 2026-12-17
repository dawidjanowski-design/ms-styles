import type { ReactNode } from 'react';

const Znacznik = () => (
  <span className="acctFilter__box" aria-hidden="true">
    <svg width="12" height="12" viewBox="0 0 12 12">
      <path d="M2.5 6.2 5 8.5l4.5-5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  </span>
);

/* Checkbox — kwadrat 18 px, zaznaczony: grafitowe wypelnienie z bialym ptaszkiem.
   menu   — wiersz w menu (filtr rachunkow, wybor kolumn): hover na tle, opis w drugiej linii.
   inline — sam kwadrat z etykieta (filtry w panelu).
   card   — karta z ramka i opisem (decyzja w formularzu, np. „Wypłać całość”); zaznaczona: ramka 1,5 px. */
export function Checkbox({
  checked,
  onChange,
  label,
  sub,
  variant = 'inline',
  disabled,
}: {
  checked: boolean;
  onChange: (v: boolean) => void;
  label: ReactNode;
  sub?: ReactNode;
  variant?: 'menu' | 'inline' | 'card';
  disabled?: boolean;
}) {
  const input = <input type="checkbox" checked={checked} disabled={disabled} onChange={(e) => onChange(e.target.checked)} />;
  if (variant === 'menu')
    return (
      <label className={`acctFilter__item ${checked ? 'is-on' : ''}`}>
        {input}
        <Znacznik />
        <span className="acctFilter__text">
          <span className="acctFilter__name">{label}</span>
          {sub && <span className="acctFilter__meta">{sub}</span>}
        </span>
      </label>
    );
  if (variant === 'card')
    return (
      <label className={`amCheck chk ${checked ? 'is-on' : ''} ${disabled ? 'is-disabled' : ''}`}>
        {input}
        <Znacznik />
        <span>
          <span className="cfAcct__name">{label}</span>
          {sub && <span className="cfAcct__sub">{sub}</span>}
        </span>
      </label>
    );
  return (
    <label className={`otCheck chk ${checked ? 'is-on' : ''} ${disabled ? 'is-disabled' : ''}`}>
      {input}
      <Znacznik />
      {label}
    </label>
  );
}

/* Przelacznik — wlacza ustawienie, ktore dziala od razu (bez „Zapisz”), np. automatyczny transfer nadwyzki.
   44 x 26 px, wlaczony: grafit. Etykieta obok, poza komponentem; tu aria-label. */
export function Switch({ checked, onChange, label }: { checked: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <button type="button" role="switch" aria-checked={checked} aria-label={label} className={`okiSwitch ${checked ? 'is-on' : ''}`} onClick={() => onChange(!checked)}>
      <span />
    </button>
  );
}
