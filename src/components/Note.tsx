import type { ReactNode } from 'react';
import { AlertTriangle, Info, X } from '../icons/Feather';

/* Notka — blok tekstu na tle w tresci ekranu lub modala.
   info: szare tlo, tekst muted — wyjasnienie, ktore warto przeczytac (np. „stopa zwrotu jest po oplatach”).
   warn: bursztyn — ograniczenie albo konsekwencja, ktora zmienia decyzje (np. utrata ulgi, brak wyplaty czesciowej).
   Opcjonalny tytul pogrubiony w pierwszej linii. */
export function Note({
  tone = 'info',
  title,
  children,
  className = '',
  onClose,
}: {
  tone?: 'info' | 'warn';
  title?: ReactNode;
  children: ReactNode;
  className?: string;
  /** Notka do zamkniecia (stala informacja na ekranie, np. zasady wyplaty z IKE) — z ikona i krzyzykiem. */
  onClose?: () => void;
}) {
  if (onClose)
    return (
      <div className={`ofNote ofNote--box ${tone === 'warn' ? 'ofNote--warn' : ''} ${className}`.trim().replace(/\s+/g, ' ')} role="note">
        <span className="ofNote__icon" aria-hidden="true">
          {tone === 'warn' ? <AlertTriangle size={16} /> : <Info size={16} />}
        </span>
        <p className="ofNote__body">
          {title && <strong>{title}</strong>}
          {title && ' '}
          {children}
        </p>
        <button type="button" className="ofNote__close" aria-label="Zamknij komunikat" onClick={onClose}>
          <X size={16} />
        </button>
      </div>
    );
  return (
    <p className={`ofNote ${tone === 'warn' ? 'ofNote--warn' : ''} ${className}`.trim().replace(/\s+/g, ' ')}>
      {title && <strong>{title}</strong>}
      {title && ' '}
      {children}
    </p>
  );
}

/* Ostrzezenie o zdarzeniu — karta w bursztynie z ikona i tytulem, np. ogloszony wczesniejszy wykup serii.
   Stoi nad sekcjami (w kolumnie bocznej lub nad trescia), nie wewnatrz karty. */
export function Alert({ title, kind, children }: { title: ReactNode; kind?: ReactNode; children: ReactNode }) {
  return (
    <div className="serAlert" role="status">
      <span className="serAlert__title">
        <AlertTriangle size={16} />
        {title}
      </span>
      {kind && <span className="serAlert__kind">{kind}</span>}
      {children}
    </div>
  );
}

/* Przypis — zwykly tekst muted 13 px pod sekcja lub w szufladzie (np. ryzyko inwestycyjne, zrodlo danych). */
export function Footnote({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <p className={`corpNote ${className}`.trim()}>{children}</p>;
}
