import { useEffect, useRef, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { Checkbox } from './Checkbox';
import { ChevronDown, Download, Sliders, X } from '../icons/Feather';
import { zl } from './kwota';
import { FIZ_FUNDS, fizValue, type FizFund } from '../data/fizV10';

/* „Pełna tabela” funduszy (FIZ, a przez FundsFullTable takze FIO) na calym ekranie — ten sam kontener, naglowek,
   sortowanie, wybor kolumn, eksport i wiersz „Razem” co Pełna tabela obligacji
   (CorpFullTableV10, klasy .ft*), z kolumnami funduszu: certyfikaty, wycena, koszt,
   wynik, dochody i okno wykupu. */

export type FullCol<T> = { id: string; label: string; num?: boolean; w: string; get: (f: T) => string | number; show: (f: T) => string; sub?: (f: T) => string };
type Col = FullCol<FizFund>;

const dataKey = (d: string) => d.split('.').reverse().join('');
const pln = (v: number) => `${zl(v)} PLN`;
const plnZnak = (v: number) => `${v > 0 ? '+' : v < 0 ? '−' : ''}${zl(Math.abs(v))} PLN`;
const pct = (v: number) => `${v > 0 ? '+' : v < 0 ? '−' : ''}${Math.abs(v).toFixed(2).replace('.', ',')}%`;
const wynik = (f: FizFund) => fizValue(f) - f.cost;
const total = FIZ_FUNDS.reduce((a, f) => a + fizValue(f), 0);

const COLS: Col[] = [
  { id: 'name', label: 'Fundusz', w: 'minmax(260px, 1fr)', get: (f) => f.name, show: (f) => f.name, sub: (f) => `${f.series} · ${f.account}` },
  { id: 'count', label: 'Certyfikaty', num: true, w: '96px', get: (f) => f.count, show: (f) => `${f.count} szt.` },
  { id: 'price', label: 'Wycena certyfikatu', num: true, w: '150px', get: (f) => f.price, show: (f) => pln(f.price), sub: (f) => f.priceDate },
  { id: 'value', label: 'Wartość bieżąca', num: true, w: '150px', get: fizValue, show: (f) => pln(fizValue(f)) },
  { id: 'cost', label: 'Koszt nabycia', num: true, w: '150px', get: (f) => f.cost, show: (f) => pln(f.cost) },
  { id: 'profit', label: 'Wynik od zakupu', num: true, w: '150px', get: wynik, show: (f) => plnZnak(wynik(f)) },
  { id: 'profitP', label: 'Wynik %', num: true, w: '96px', get: (f) => wynik(f) / f.cost, show: (f) => pct((wynik(f) / f.cost) * 100) },
  { id: 'income', label: 'Dochody 12M', num: true, w: '140px', get: (f) => f.income12m ?? 0, show: (f) => pln(f.income12m ?? 0) },
  { id: 'window', label: 'Najbliższy wykup', num: true, w: '130px', get: (f) => dataKey(f.window), show: (f) => f.window, sub: (f) => f.frequency },
  { id: 'request', label: 'Złóż żądanie do', num: true, w: '130px', get: (f) => dataKey(f.windowRequest), show: (f) => f.windowRequest },
  { id: 'payout', label: 'Środki na rachunku do', num: true, w: '160px', get: (f) => dataKey(f.windowPayout), show: (f) => f.windowPayout },
  { id: 'share', label: 'Udział', num: true, w: '72px', get: fizValue, show: (f) => `${((fizValue(f) / total) * 100).toFixed(1).replace('.', ',')}%` },
];

const funduszeOdm = (n: number) => `${n} ${n === 1 ? 'fundusz' : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 10 || n % 100 >= 20) ? 'fundusze' : 'funduszy'}`;

/* Wspolny kontener pelnej tabeli funduszy (FIZ, FIO): wiersze, kolumny i wiersz „Razem” z ekranu. */
export function FundsFullTable<T extends { id: string }>({
  open,
  onClose,
  scope,
  sub,
  rows,
  cols,
  razem,
  razemSub,
  file,
}: {
  open: boolean;
  onClose: () => void;
  scope?: ReactNode;
  /** podtytul: klasa i liczby */
  sub: string;
  rows: T[];
  cols: FullCol<T>[];
  razem: Record<string, string>;
  razemSub: string;
  /** nazwa pliku eksportu bez rozszerzenia */
  file: string;
}) {
  const [sort, setSort] = useState<{ col: string; dir: 1 | -1 }>({ col: 'value', dir: -1 });
  const [ukryte, setUkryte] = useState<string[]>([]);
  const [kolMenu, setKolMenu] = useState(false);
  const [menu, setMenu] = useState(false);
  const closeRef = useRef<HTMLButtonElement>(null);
  const kolRef = useRef<HTMLDivElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!kolMenu && !menu) return;
    const out = (e: MouseEvent) => {
      if (!kolRef.current?.contains(e.target as Node)) setKolMenu(false);
      if (!menuRef.current?.contains(e.target as Node)) setMenu(false);
    };
    document.addEventListener('mousedown', out);
    return () => document.removeEventListener('mousedown', out);
  }, [kolMenu, menu]);

  useEffect(() => {
    if (!open) return;
    const prev = document.activeElement as HTMLElement | null;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    const overflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeRef.current?.focus();
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = overflow;
      prev?.focus?.();
    };
  }, [open, onClose]);

  if (!open) return null;
  const widoczne = cols.filter((c) => !ukryte.includes(c.id));
  const col = cols.find((c) => c.id === sort.col) ?? cols[0];
  const wiersze = [...rows].sort((a, b) => {
    const x = col.get(a);
    const y = col.get(b);
    return x === y ? 0 : (x > y ? 1 : -1) * sort.dir;
  });
  const sortuj = (id: string) => setSort((s) => (s.col === id ? { col: id, dir: s.dir === 1 ? -1 : 1 } : { col: id, dir: id === 'name' ? 1 : -1 }));

  const eksport = (format: 'CSV' | 'XLS' | 'XML') => {
    const tabela = [
      widoczne.flatMap((c) => (c.sub && c.id !== 'name' ? [c.label, `${c.label} — opis`] : c.id === 'name' ? [c.label, 'Seria i rachunek'] : [c.label])),
      ...wiersze.map((f) => widoczne.flatMap((c) => (c.sub ? [c.show(f), c.sub(f)] : [c.show(f)]))),
    ];
    let tresc: string;
    let typ: string;
    if (format === 'CSV') {
      const pole = (v: string) => (/[";\n]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v);
      tresc = '\uFEFF' + tabela.map((r) => r.map(pole).join(';')).join('\r\n');
      typ = 'text/csv';
    } else {
      const esc = (v: string) => v.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
      const wiersz = (cells: string[]) => `<Row>${cells.map((c) => `<Cell><Data ss:Type="String">${esc(c)}</Data></Cell>`).join('')}</Row>`;
      tresc =
        '<?xml version="1.0" encoding="UTF-8"?>\n<?mso-application progid="Excel.Sheet"?>\n' +
        '<Workbook xmlns="urn:schemas-microsoft-com:office:spreadsheet" xmlns:ss="urn:schemas-microsoft-com:office:spreadsheet">' +
        `<Worksheet ss:Name="Struktura portfela"><Table>${tabela.map(wiersz).join('')}</Table></Worksheet></Workbook>`;
      typ = format === 'XLS' ? 'application/vnd.ms-excel' : 'application/xml';
    }
    const url = URL.createObjectURL(new Blob([tresc], { type: typ }));
    const a = document.createElement('a');
    a.href = url;
    a.download = `${file}.${format.toLowerCase()}`;
    a.click();
    URL.revokeObjectURL(url);
    setMenu(false);
  };

  return createPortal(
    <div className="ft" role="dialog" aria-modal="true" aria-labelledby="ftTitle" style={{ ['--ft-cols' as string]: widoczne.map((c) => c.w).join(' ') }}>
      <header className="ft__head">
        <div className="ft__titleBlock">
          <h2 className="ft__title" id="ftTitle">
            Struktura portfela
          </h2>
          <span className="ft__sub">{sub}</span>
        </div>
        <div className="ft__actions">
          {scope}
          {scope && <span className="ft__sep" aria-hidden="true" />}
          <div className="acctFilter ftExport" ref={kolRef}>
            <button type="button" className="btn ftCols__btn" aria-label="Kolumny" title="Kolumny" aria-haspopup="true" aria-expanded={kolMenu} onClick={() => setKolMenu((v) => !v)}>
              <Sliders size={14} />
            </button>
            {kolMenu && (
              <div className="acctFilter__menu ftExport__menu ftCols__menu" role="group" aria-label="Widoczne kolumny">
                {cols.slice(1).map((c) => {
                  const on = !ukryte.includes(c.id);
                  return <Checkbox key={c.id} variant="menu" checked={on} onChange={() => setUkryte((u) => (on ? [...u, c.id] : u.filter((x) => x !== c.id)))} label={c.label} />;
                })}
              </div>
            )}
          </div>
          <div className="acctFilter ftExport" ref={menuRef}>
            <button type="button" className="btn" aria-haspopup="menu" aria-expanded={menu} onClick={() => setMenu((v) => !v)}>
              <Download size={14} />
              Eksport
              <ChevronDown size={14} />
            </button>
            {menu && (
              <div className="acctFilter__menu dropV10 ftExport__menu" role="menu">
                {(['CSV', 'XLS', 'XML'] as const).map((f) => (
                  <button type="button" role="menuitem" key={f} className="dropV10__item" onClick={() => eksport(f)}>
                    {f}
                  </button>
                ))}
              </div>
            )}
          </div>
          <button type="button" className="ft__close" aria-label="Zamknij pełną tabelę" onClick={onClose} ref={closeRef}>
            <X size={18} />
          </button>
        </div>
      </header>

      <div className="ft__body">
        <div className="corpCard corpShell ft__shell">
          <div className="corpShell__inner">
            <div className="ftTable">
              <div className="ftRow ftRow--head">
                {widoczne.map((c) => (
                  <button
                    type="button"
                    key={c.id}
                    data-col={c.id}
                    className={`ftRow__th ${c.num ? 'is-num' : ''} ${sort.col === c.id ? 'is-active' : ''}`}
                    onClick={() => sortuj(c.id)}
                    aria-sort={sort.col === c.id ? (sort.dir === 1 ? 'ascending' : 'descending') : undefined}
                  >
                    {c.label}
                    <ChevronDown size={12} className={`ftRow__sort ${sort.col === c.id && sort.dir === 1 ? 'is-up' : ''}`} />
                  </button>
                ))}
              </div>
              {wiersze.map((f) => (
                <div className="ftRow" key={f.id}>
                  {widoczne.map((c) =>
                    c.id === 'name' ? (
                      <span className="ftRow__name" key={c.id}>
                        {c.show(f)}
                        <span className="ftRow__sub">{c.sub?.(f)}</span>
                      </span>
                    ) : (
                      <span className={`ftRow__cell ${c.num ? 'is-num' : ''} ${c.sub ? 'ftRow__cell--stack' : ''}`} key={c.id} data-col={c.id}>
                        {c.show(f)}
                        {c.sub && <span className="ftRow__sub">{c.sub(f)}</span>}
                      </span>
                    ),
                  )}
                </div>
              ))}
            </div>
          </div>
          <div className="corpShell__foot">
            <div className="ftTable">
              <div className="ftRow ftRow--total">
                <span className="ftRow__name">
                  Razem
                  <span className="ftRow__sub">{razemSub}</span>
                </span>
                {widoczne.slice(1).map((c) => (
                  <span className={`ftRow__cell ${c.num ? 'is-num' : ''}`} key={c.id} data-col={c.id}>
                    {razem[c.id]}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>,
    document.body,
  );
}

export function FizFullTableV10({ open, onClose, scope, title }: { open: boolean; onClose: () => void; scope?: ReactNode; title: string }) {
  const S = (f: (x: FizFund) => number) => FIZ_FUNDS.reduce((a, x) => a + f(x), 0);
  const koszt = S((f) => f.cost);
  const opis = `${funduszeOdm(FIZ_FUNDS.length)} · ${S((f) => f.count)} certyfikatów`;
  const razem: Record<string, string> = {
    count: `${S((f) => f.count)} szt.`,
    price: '—',
    value: pln(total),
    cost: pln(koszt),
    profit: plnZnak(total - koszt),
    profitP: pct(((total - koszt) / koszt) * 100),
    income: pln(S((f) => f.income12m ?? 0)),
    window: [...FIZ_FUNDS].sort((a, b) => dataKey(a.window).localeCompare(dataKey(b.window)))[0].window,
    request: '—',
    payout: '—',
    share: '100,0%',
  };
  return <FundsFullTable open={open} onClose={onClose} scope={scope} sub={`${title} · ${opis}`} rows={FIZ_FUNDS} cols={COLS} razem={razem} razemSub={opis} file="struktura-fiz" />;
}
