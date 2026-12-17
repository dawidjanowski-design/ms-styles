import { Fragment } from 'react';
import { ChevronRight } from '../icons/Feather';

export type Crumb = { label: string; onClick?: () => void };

/* Okruszki nad naglowkiem ekranu: kolejne poziomy jako linki, ostatni to
   biezacy ekran (bez linku). Poziom bez onClick to tekst bez akcji.
   Ten sam markup co dotad na ekranach — klasy .crumbs*. */
export function Breadcrumbs({ items }: { items: Crumb[] }) {
  const last = items.length - 1;
  return (
    <nav className="crumbs" aria-label="Ścieżka nawigacji">
      {items.map((c, i) => (
        <Fragment key={`${c.label}-${i}`}>
          {i === last ? (
            <span className="crumbs__current" aria-current="page">
              {c.label}
            </span>
          ) : c.onClick ? (
            <button type="button" className="crumbs__link" onClick={c.onClick}>
              {c.label}
            </button>
          ) : (
            <span className="crumbs__link crumbs__link--static">{c.label}</span>
          )}
          {i < last && <ChevronRight size={13} className="crumbs__sep" />}
        </Fragment>
      ))}
    </nav>
  );
}
