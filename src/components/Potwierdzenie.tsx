import { Check } from '../icons/Feather';

/* Potwierdzenie zlecenia — waska karta (480 px) na srodku ekranu po zlozeniu zlecenia.
   Ikona, tytul („… przyjęte”), jedno zdanie co sie stanie dalej, szczegoly zlecenia w szarym bloku
   i dwie akcje rowna szeroka: druga po lewej, glowna (grafitowa) po prawej.
   Naglowek ekranu znika — potwierdzenie jest jedyna trescia. W modalu: wzor „Potwierdzenie” w Kontenery/Modal. */
export function Potwierdzenie({
  title,
  sub,
  rows,
  primary,
  secondary,
}: {
  title: string;
  sub: string;
  rows: [string, string][];
  primary: { label: string; onClick: () => void };
  secondary?: { label: string; onClick: () => void };
}) {
  return (
    <section className="cfOk" aria-live="polite">
      <span className="cfDone__icon" aria-hidden="true">
        <Check size={22} />
      </span>
      <h2 className="cfOk__title">{title}</h2>
      <p className="cfOk__sub">{sub}</p>
      <dl className="cfOk__rows">
        {rows.map(([l, v]) => (
          <div className="cfOk__row" key={l}>
            <dt>{l}</dt>
            <dd>{v}</dd>
          </div>
        ))}
      </dl>
      <div className="cfOk__actions">
        {secondary && (
          <button type="button" className="btn" onClick={secondary.onClick}>
            {secondary.label}
          </button>
        )}
        <button type="button" className="btn btn--primary" onClick={primary.onClick}>
          {primary.label}
        </button>
      </div>
    </section>
  );
}
