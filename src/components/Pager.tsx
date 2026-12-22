import { ChevronDown } from '../icons/Feather';
import { DropdownV10 } from './DropdownV10';

/* Stronicowanie dlugich tabel (Oferta: ~412 serii, ~1 084 funduszy). Stopka karty:
   po lewej zakres „1–25 z 236”, na srodku strony (pierwsza, ostatnia, sasiedzi biezacej,
   reszta jako „…”), po prawej liczba wierszy na stronie. Przy jednej stronie znika. */
export const NA_STRONE_OPCJE = [25, 50, 100] as const;

function numery(akt: number, ile: number): (number | '…')[] {
  if (ile <= 7) return Array.from({ length: ile }, (_, i) => i + 1);
  const s = new Set([1, ile, akt - 1, akt, akt + 1]);
  if (akt <= 3) [2, 3, 4].forEach((n) => s.add(n));
  if (akt >= ile - 2) [ile - 3, ile - 2, ile - 1].forEach((n) => s.add(n));
  const lista = [...s].filter((n) => n >= 1 && n <= ile).sort((a, b) => a - b);
  const out: (number | '…')[] = [];
  lista.forEach((n, i) => {
    if (i > 0 && n - lista[i - 1] > 1) out.push('…');
    out.push(n);
  });
  return out;
}

export function Pager({
  total,
  page,
  perPage,
  onPage,
  onPerPage,
  jednostka,
}: {
  total: number;
  page: number;
  perPage: number;
  onPage: (p: number) => void;
  onPerPage: (n: number) => void;
  /** np. „serii”, „funduszy” — do opisu zakresu */
  jednostka: string;
}) {
  const ile = Math.max(1, Math.ceil(total / perPage));
  if (total <= NA_STRONE_OPCJE[0]) return null;
  const od = (page - 1) * perPage + 1;
  const doo = Math.min(total, page * perPage);
  const fmt = (n: number) => n.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
  return (
    <nav className="pager" aria-label="Strony tabeli">
      <span className="pager__range">
        {fmt(od)}–{fmt(doo)} z {fmt(total)} {jednostka}
      </span>
      <div className="pager__pages">
        <button type="button" className="pager__btn" aria-label="Poprzednia strona" disabled={page === 1} onClick={() => onPage(page - 1)}>
          <ChevronDown size={14} className="pager__prev" />
        </button>
        {numery(page, ile).map((n, i) =>
          n === '…' ? (
            <span key={`e${i}`} className="pager__gap" aria-hidden="true">
              …
            </span>
          ) : (
            <button type="button" key={n} className={`pager__btn ${n === page ? 'is-on' : ''}`} aria-current={n === page ? 'page' : undefined} onClick={() => onPage(n)}>
              {n}
            </button>
          ),
        )}
        <button type="button" className="pager__btn" aria-label="Następna strona" disabled={page === ile} onClick={() => onPage(page + 1)}>
          <ChevronDown size={14} className="pager__next" />
        </button>
      </div>
      <div className="pager__per">
        <span>Na stronie</span>
        <DropdownV10 label="Wierszy na stronie" options={NA_STRONE_OPCJE.map(String)} value={String(perPage)} onChange={(v) => onPerPage(Number(v))} />
      </div>
    </nav>
  );
}
