import type { ReactNode } from 'react';
import { AlertTriangle } from '../icons/Feather';

/* Notka — blok tekstu na tle w tresci ekranu lub modala.
   info: szare tlo, tekst muted — wyjasnienie, ktore warto przeczytac (np. „stopa zwrotu jest po oplatach”).
   warn: bursztyn — ograniczenie albo konsekwencja, ktora zmienia decyzje (np. utrata ulgi, brak wyplaty czesciowej).
   Opcjonalny tytul pogrubiony w pierwszej linii. */
export function Note({
  tone = 'info',
  title,
  children,
  className = '',
}: {
  tone?: 'info' | 'warn';
  title?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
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
