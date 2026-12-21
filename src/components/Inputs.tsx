import type { ReactNode } from 'react';
import { Search } from '../icons/Feather';
import { parseZl, zl } from './kwota';

/* Pole kwoty: etykieta nad polem, waluta w polu po prawej, pod polem podpowiedz
   albo blad (blad zastepuje podpowiedz). Przyjmuje tylko cyfry, spacje i przecinek;
   po wyjsciu z pola formatuje do "1 234,50". Szybkie kwoty (chips) pod polem.
   md 48 px / 18 px — formularze na ekranie; lg 56 px / 22 px — formularze w modalu. */
export function AmountInput({
  label,
  value,
  onChange,
  hint,
  error,
  placeholder = '0,00',
  currency = 'PLN',
  size = 'md',
  readOnly,
  chips,
  ariaLabel,
  integer,
}: {
  label?: ReactNode;
  value: string;
  onChange?: (v: string) => void;
  hint?: ReactNode;
  error?: ReactNode;
  placeholder?: string;
  currency?: string;
  size?: 'md' | 'lg';
  readOnly?: boolean;
  chips?: { label: string; value: number }[];
  ariaLabel?: string;
  /** liczba sztuk (np. certyfikaty): bez groszy, grupowanie tysiecy */
  integer?: boolean;
}) {
  const v = parseZl(value);
  const fmt = (n: number) => (integer ? zl(Math.floor(n)).split(',')[0] : zl(n));
  const blad = Boolean(error);
  return (
    <>
      <label className="cfField">
        {label && <span className="cfField__label">{label}</span>}
        <span className={`cfInput ${size === 'lg' ? 'cfInput--lg' : ''} ${readOnly ? 'is-static' : ''} ${blad ? 'is-error' : ''}`}>
          <input
            inputMode={integer ? 'numeric' : 'decimal'}
            placeholder={placeholder}
            value={value}
            readOnly={readOnly}
            aria-label={ariaLabel}
            aria-invalid={blad}
            onChange={(e) => onChange?.(e.target.value.replace(integer ? /[^\d\s]/g : /[^\d\s,.]/g, ''))}
            onBlur={() => !readOnly && v > 0 && onChange?.(fmt(v))}
          />
          <span className="cfInput__cur">{currency}</span>
        </span>
        {blad ? (
          <span className="cfError" role="alert">
            {error}
          </span>
        ) : (
          hint && <span className="cfField__label">{hint}</span>
        )}
      </label>
      {chips && chips.length > 0 && (
        <div className="cfChips">
          {chips.map((c) => (
            <button key={c.label} type="button" className="cfChip" onClick={() => onChange?.(fmt(c.value))}>
              {c.label}
            </button>
          ))}
        </div>
      )}
    </>
  );
}

/* Wyszukiwarka nad tabela: ikona lupy, pole bez ramki, zaokraglona pigulka.
   plain — tlo ekranu (w filtrach na karcie); bar — biala pigulka z cieniem (pasek nad tabela). */
export function SearchInput({
  value,
  onChange,
  placeholder,
  variant = 'plain',
  className = '',
}: {
  value: string;
  onChange: (v: string) => void;
  placeholder: string;
  variant?: 'plain' | 'bar';
  className?: string;
}) {
  return (
    <label className={`acctSearch ${variant === 'bar' ? 'otSearch' : ''} ${className}`}>
      <Search size={14} className="icon--muted" />
      <input value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} aria-label={placeholder} />
    </label>
  );
}

/* Zakres od–do w filtrach (np. data wykupu, oprocentowanie). */
export function RangeInput({
  label,
  from,
  to,
  onChange,
}: {
  label: string;
  from?: string;
  to?: string;
  onChange?: (from: string, to: string) => void;
}) {
  return (
    <span className="otMore__field">
      <span className="cfField__label">{label}</span>
      <span className="otRange">
        <input placeholder="od" aria-label={`${label} od`} value={from} onChange={(e) => onChange?.(e.target.value, to ?? '')} />{' '}
        <input placeholder="do" aria-label={`${label} do`} value={to} onChange={(e) => onChange?.(from ?? '', e.target.value)} />
      </span>
    </span>
  );
}
