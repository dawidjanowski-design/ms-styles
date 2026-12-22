/* Nr 12/13: Oferta, etap 2 — zakladki z tabelami (wireframe'y V2b Fundusze,
   V2c Obligacje notowane, V2d Certyfikaty FIZ). Jeden komponent tabeli:
   filtry nad tabela (bez karty), sortowanie po naglowku, wybor kolumn i
   eksport jak w pelnej tabeli struktury, grupy kolumn na szarym pasie,
   „Kup” jako zwykly przycisk, ktory ciemnieje po najechaniu na wiersz. */

import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { LoadMore } from './LoadMore';
import { Checkbox } from './Checkbox';
import { createPortal } from 'react-dom';
import { CERTYFIKATY_WSZYSTKIE as CERTYFIKATY, FUNDUSZE_WSZYSTKIE as FUNDUSZE, NOTOWANE_WSZYSTKIE as NOTOWANE, type Notowana } from '../data/ofertaV10';
import { Pills } from './ui';
import { ChevronDown, Download, Maximize2, Sliders, X } from '../icons/Feather';
import { RangeInput, SearchInput } from './Inputs';

type Col<T> = {
  id: string;
  label: string;
  num?: boolean;
  /** kolumny z jednej grupy dostaja wspolny pas i naglowek grupy */
  group?: string;
  width: string;
  get: (r: T) => number | string;
  show: (r: T) => ReactNode;
  /** tekst do eksportu, gdy show zwraca element */
  text?: (r: T) => string;
};

const liczba = (v: number | null, d = 2) =>
  v === null ? '–' : v.toFixed(d).replace('.', ',').replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
const pln = (v: number) => `${liczba(v)} PLN`;
const znak = (v: number) => `${v > 0 ? '+' : v < 0 ? '−' : ''}${liczba(Math.abs(v))}%`;
const dataKey = (d: string) => d.split('.').reverse().join('');

function Select({ label }: { label: string }) {
  return (
    <button type="button" className="selectBtn">
      {label}
      <ChevronDown size={14} className="icon--muted" />
    </button>
  );
}

/* ------------------------------- tabela ogolna ------------------------------- */

function Tabela<T>({
  tytul,
  aktualizacja,
  lewa,
  prawa,
  licznik,
  jednostka,
  cols,
  rows,
  rowKey,
  stopka,
  plik,
}: {
  tytul: string;
  /** „Zaktualizowano …” pod tytulem */
  aktualizacja: string;
  /** przelacznik typu pod tytulem (obligacje) */
  lewa?: ReactNode;
  /** wyszukiwarka i filtry — po prawej, obok eksportu i kolumn */
  prawa: ReactNode;
  licznik: string;
  /** do opisu zakresu stron, np. „serii” */
  jednostka: string;
  cols: Col<T>[];
  rows: T[];
  rowKey: (r: T) => string;
  stopka: string;
  plik: string;
}) {
  const [sort, setSort] = useState<{ col: string; dir: 1 | -1 } | null>(null);
  const [ukryte, setUkryte] = useState<string[]>([]);
  const [menu, setMenu] = useState<'kol' | 'eksport' | null>(null);
  /* „Pełna tabela” — ta sama tabela na calym ekranie, jak w strukturze portfela */
  const [full, setFull] = useState(false);
  useEffect(() => {
    if (!full) return;
    const k = (e: KeyboardEvent) => e.key === 'Escape' && !document.querySelector('.drawerRoot') && setFull(false);
    window.addEventListener('keydown', k);
    const o = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', k);
      document.body.style.overflow = o;
    };
  }, [full]);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!menu) return;
    const out = (e: MouseEvent) => !ref.current?.contains(e.target as Node) && setMenu(null);
    document.addEventListener('mousedown', out);
    return () => document.removeEventListener('mousedown', out);
  }, [menu]);

  const widoczne = cols.filter((c) => !ukryte.includes(c.id));
  const sorted = useMemo(() => {
    if (!sort) return rows;
    const c = cols.find((x) => x.id === sort.col);
    if (!c) return rows;
    return [...rows].sort((a, b) => {
      const x = c.get(a);
      const y = c.get(b);
      return x === y ? 0 : (x > y ? 1 : -1) * sort.dir;
    });
  }, [rows, cols, sort]);
  /* Dlugie listy (setki serii, ponad tysiac funduszy) doladowujemy porcjami po 25:
     kazde „Załaduj więcej” dokleja kolejne wiersze pod spodem, „Zwiń” wraca do pierwszej
     porcji. Nowe filtry, wyszukiwanie albo sortowanie tez wracaja do pierwszej porcji. */
  const PORCJA = 25;
  const [ile, setIle] = useState(PORCJA);
  const odcisk = `${rows.length}:${rows[0] ? rowKey(rows[0]) : ''}`;
  useEffect(() => setIle(PORCJA), [odcisk, sort]);
  const widac = sorted.slice(0, ile);
  const wszystko = ile >= sorted.length;
  const kolejne = Math.min(PORCJA, sorted.length - ile);
  const siatka = [...widoczne.map((c) => c.width), '72px'].join(' ');
  /* grupy: kolejne kolumny z ta sama nazwa grupy laczone w jeden naglowek */
  const grupy: { name?: string; span: number }[] = [];
  widoczne.forEach((c) => {
    const last = grupy[grupy.length - 1];
    if (last && last.name === c.group) last.span++;
    else grupy.push({ name: c.group, span: 1 });
  });
  const maGrupy = grupy.some((g) => g.name);

  const eksport = (fmt: 'CSV' | 'XLS') => {
    const t = [widoczne.map((c) => c.label), ...sorted.map((r) => widoczne.map((c) => (c.text ? c.text(r) : String(c.show(r)))))];
    const tresc =
      fmt === 'CSV'
        ? '﻿' + t.map((r) => r.map((v) => (/[";\n]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v)).join(';')).join('\r\n')
        : '<?xml version="1.0" encoding="UTF-8"?>\n<?mso-application progid="Excel.Sheet"?>\n<Workbook xmlns="urn:schemas-microsoft-com:office:spreadsheet" xmlns:ss="urn:schemas-microsoft-com:office:spreadsheet"><Worksheet ss:Name="Oferta"><Table>' +
          t.map((r) => `<Row>${r.map((v) => `<Cell><Data ss:Type="String">${v.replace(/&/g, '&amp;').replace(/</g, '&lt;')}</Data></Cell>`).join('')}</Row>`).join('') +
          '</Table></Worksheet></Workbook>';
    const url = URL.createObjectURL(new Blob([tresc], { type: fmt === 'CSV' ? 'text/csv' : 'application/vnd.ms-excel' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = `${plik}.${fmt.toLowerCase()}`;
    a.click();
    URL.revokeObjectURL(url);
    setMenu(null);
  };

  const karta = (
  <div className="corpCard corpShell">
    <div className="corpShell__inner otScroll">
      <div className="otTable" style={{ ['--ot-cols' as string]: siatka }}>
        {maGrupy && (
          <div className="otRow otRow--groups" aria-hidden="true">
            {grupy.map((g, i) => (
              <span key={i} className={g.name ? 'otGroup' : ''} style={{ gridColumn: `span ${g.span}` }}>
                {g.name}
              </span>
            ))}
            <span />
          </div>
        )}
        <div className="otRow otRow--head">
          {widoczne.map((c) => (
            <button
              type="button"
              key={c.id}
              className={`otTh ${c.num ? 'is-num' : ''} ${c.group ? 'is-sess' : ''} ${sort?.col === c.id ? 'is-active' : ''}`}
              onClick={() => setSort((s) => (s?.col === c.id ? { col: c.id, dir: s.dir === 1 ? -1 : 1 } : { col: c.id, dir: c.num ? -1 : 1 }))}
              aria-sort={sort?.col === c.id ? (sort.dir === 1 ? 'ascending' : 'descending') : undefined}
            >
              {c.label}
              <ChevronDown size={12} className={`ftRow__sort ${sort?.col === c.id && sort.dir === 1 ? 'is-up' : ''}`} />
            </button>
          ))}
          <span />
        </div>
        {sorted.length === 0 && <p className="corpNote otEmpty">Brak papierów spełniających filtry.</p>}
        {widac.map((r) => (
          <div className="otRow" key={rowKey(r)}>
            {widoczne.map((c) => (
              <span key={c.id} className={`otCell ${c.num ? 'is-num' : ''} ${c.group ? 'is-sess' : ''}`}>
                {c.show(r)}
              </span>
            ))}
            <span className="otBuy">
              <button type="button" className="otBuy__btn">Kup</button>
            </span>
          </div>
        ))}
      </div>
      {sorted.length > PORCJA && (
        <LoadMore
          remaining={kolejne}
          expanded={wszystko}
          label={`Załaduj więcej · ${widac.length} z ${sorted.length.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ')} ${jednostka}`}
          onToggle={() => setIle((n) => (wszystko ? PORCJA : n + PORCJA))}
        />
      )}
    </div>
    <div className="corpShell__foot">
      <div className="corpShell__row otFoot">
        <span className="corpNote">{stopka}</span>
        <span className="corpNote">{licznik}</span>
      </div>
    </div>
  </div>
  );

  const prawy = (
      <div className="otBar__right" ref={ref}>
        {prawa}
        <span className="ft__sep" aria-hidden="true" />
        <div className="acctFilter">
          <button type="button" className="btn ftCols__btn" aria-label="Kolumny" title="Kolumny" aria-expanded={menu === 'kol'} onClick={() => setMenu(menu === 'kol' ? null : 'kol')}>
            <Sliders size={14} />
          </button>
          {menu === 'kol' && (
            <div className="acctFilter__menu ftExport__menu ftCols__menu" role="group" aria-label="Widoczne kolumny">
              {cols.slice(1).map((c) => {
                const on = !ukryte.includes(c.id);
                return (
                  <Checkbox key={c.id} variant="menu" checked={on} onChange={() => setUkryte((u) => (on ? [...u, c.id] : u.filter((x) => x !== c.id)))} label={c.group ? `${c.label} (${c.group.toLowerCase()})` : c.label} />
                );
              })}
            </div>
          )}
        </div>
        <div className="acctFilter">
          <button type="button" className="btn" aria-haspopup="menu" aria-expanded={menu === 'eksport'} onClick={() => setMenu(menu === 'eksport' ? null : 'eksport')}>
            <Download size={14} />
            Eksport
            <ChevronDown size={14} />
          </button>
          {menu === 'eksport' && (
            <div className="acctFilter__menu dropV10 ftExport__menu" role="menu">
              {(['CSV', 'XLS'] as const).map((f) => (
                <button type="button" role="menuitem" key={f} className="dropV10__item" onClick={() => eksport(f)}>
                  {f}
                </button>
              ))}
            </div>
          )}
        </div>
        {!full && (
          <button type="button" className="btn" onClick={() => setFull(true)}>
            <Maximize2 size={14} />
            Pełna tabela
          </button>
        )}
      </div>
  );

  return (
    <section className="corpSection otSection">
      {/* bez przelacznika typu tytul i kontrolki stoja w jednym rzedzie */}
      <div className={`otBar ${lewa ? 'otBar--stack' : ''}`}>
        <div className="otBar__title">
          <h2 className="sectionTitle">{tytul}</h2>
          <span className="otBar__sub">Zaktualizowano {aktualizacja}</span>
        </div>
        {!lewa && prawy}
      </div>
      {lewa && (
        <div className="otBar">
          <div className="otBar__left">{lewa}</div>
          {prawy}
        </div>
      )}

      {!full && karta}
      {full &&
        createPortal(
          <div className="ft otFull" role="dialog" aria-modal="true" aria-labelledby="otFullTitle">
            <header className="ft__head">
              <div className="ft__titleBlock">
                <h2 className="ft__title" id="otFullTitle">
                  {tytul}
                </h2>
                <span className="ft__sub">Zaktualizowano {aktualizacja}</span>
              </div>
              <div className="ft__actions">
                {lewa}
                {lewa && <span className="ft__sep" aria-hidden="true" />}
                {prawy}
                <button type="button" className="ft__close" aria-label="Zamknij pełną tabelę" onClick={() => setFull(false)}>
                  <X size={18} />
                </button>
              </div>
            </header>
            <div className="ft__body">{karta}</div>
          </div>,
          document.body
        )}
    </section>
  );
}

/* -------------------------------- zakladki -------------------------------- */

/* Filtry w prawym panelu (ten sam co szuflada gotowki na Portfelu) — zamiast
   rzedu dropdownow albo okienka pod przyciskiem. */
export function Filtry({ pola, extra, aktywne, wyniki }: { pola: string[]; extra?: ReactNode; aktywne?: number; wyniki: number }) {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    if (!open) return;
    const k = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', k);
    return () => window.removeEventListener('keydown', k);
  }, [open]);
  return (
    <>
      <button type="button" className={`btn otFilterBtn ${aktywne ? 'is-on' : ''}`} aria-expanded={open} onClick={() => setOpen(true)}>
        <Sliders size={14} />
        Filtry
        {aktywne ? <span className="otFilterBtn__n">{aktywne}</span> : null}
      </button>
      {open &&
        createPortal(
          <div className="drawerRoot">
            <div className="drawerBackdrop" onClick={() => setOpen(false)} />
            <aside className="drawer otDrawer" role="dialog" aria-modal="true" aria-labelledby="otDrawerTitle">
              <div className="drawer__head">
                <div className="drawer__titleBlock">
                  <h2 className="drawer__title" id="otDrawerTitle">
                    Filtry
                  </h2>
                  <span className="drawer__sub">{aktywne ? `${aktywne} aktywny` : 'Brak aktywnych filtrów'}</span>
                </div>
                <button type="button" className="drawer__close" aria-label="Zamknij" onClick={() => setOpen(false)}>
                  <X size={18} />
                </button>
              </div>
              <div className="otDrawer__body">
                {pola.map((p) => (
                  <span className="otMore__field" key={p}>
                    <span className="cfField__label">{p}</span>
                    <Select label="Wszystkie" />
                  </span>
                ))}
                {extra}
              </div>
              <div className="otDrawer__foot">
                <button type="button" className="btn btn--ghost" onClick={() => setOpen(false)}>
                  Wyczyść
                </button>
                <button type="button" className="btn btn--primary" onClick={() => setOpen(false)}>
                  Pokaż wyniki ({wyniki})
                </button>
              </div>
            </aside>
          </div>,
          document.body
        )}
    </>
  );
}

function Szukaj({ value, onChange, placeholder }: { value: string; onChange: (v: string) => void; placeholder: string }) {
  return <SearchInput variant="bar" value={value} onChange={onChange} placeholder={placeholder} />;
}

export function OfertaFundusze() {
  const [q, setQ] = useState('');
  const rows = FUNDUSZE.filter((f) => `${f.name} ${f.tfi}`.toLowerCase().includes(q.trim().toLowerCase()));
  const cols: Col<(typeof FUNDUSZE)[number]>[] = [
    { id: 'name', label: 'Fundusz', width: 'minmax(240px, 1fr)', get: (r) => r.name, text: (r) => r.name, show: (r) => <Nazwa a={r.name} b={r.tfi} /> },
    { id: 'cat', label: 'Kategoria', width: '170px', get: (r) => r.cat, show: (r) => r.cat },
    { id: 'price', label: 'Wycena jednostki', num: true, width: '140px', get: (r) => r.price, text: (r) => pln(r.price), show: (r) => <Nazwa a={pln(r.price)} b={`wycena · ${r.date}`} right /> },
    { id: 'r1d', label: '1D', num: true, group: 'Stopa zwrotu', width: '84px', get: (r) => r.r1d, text: (r) => znak(r.r1d), show: (r) => <span className="otPos">{znak(r.r1d)}</span> },
    { id: 'r1m', label: '1M', num: true, group: 'Stopa zwrotu', width: '84px', get: (r) => r.r1m, text: (r) => znak(r.r1m), show: (r) => <span className="otPos">{znak(r.r1m)}</span> },
    { id: 'r6m', label: '6M', num: true, group: 'Stopa zwrotu', width: '84px', get: (r) => r.r6m, text: (r) => znak(r.r6m), show: (r) => <span className="otPos">{znak(r.r6m)}</span> },
    { id: 'min', label: 'Min. wpłata', num: true, width: '110px', get: (r) => r.min, text: (r) => `${liczba(r.min, 0)} PLN`, show: (r) => `${liczba(r.min, 0)} PLN` },
  ];
  return (
    <Tabela
      tytul="Fundusze otwarte"
      aktualizacja="18.11.2026 · wyceny jednostek"
      prawa={
        <>
          <Szukaj value={q} onChange={setQ} placeholder="Szukaj funduszu lub TFI" />
          <Filtry pola={['TFI', 'Kategoria', 'Poziom ryzyka', 'Waluta', 'Geografia', 'SRI']} wyniki={rows.length} />
        </>
      }
      cols={cols}
      rows={rows}
      rowKey={(r) => r.name}
      stopka="Fundusze otwarte nie są notowane — kupujesz po najbliższej wycenie jednostki. Wyniki historyczne nie są gwarancją przyszłych."
      licznik={`${rows.length} z 1 084 funduszy`}
      jednostka="funduszy"
      plik="oferta-fundusze"
    />
  );
}

function Nazwa({ a, b, right, tone }: { a: string; b?: string; right?: boolean; tone?: 'pos' | 'neg' }) {
  return (
    <span className={`otName ${right ? 'is-right' : ''}`}>
      <span className={`otName__a ${tone ? `otTone--${tone}` : ''}`}>{a}</span>
      {b && <span className="otName__b">{b}</span>}
    </span>
  );
}

const sesja = <T extends { open: number | null; close: number | null; min: number | null; max: number | null; avg: number | null; vol: number | null }>(): Col<T>[] => [
  { id: 'open', label: 'Otwarcie', num: true, group: 'Poprzednia sesja', width: '72px', get: (r) => r.open ?? -1, text: (r) => liczba(r.open), show: (r) => liczba(r.open) },
  { id: 'close', label: 'Zamknięcie', num: true, group: 'Poprzednia sesja', width: '84px', get: (r) => r.close ?? -1, text: (r) => liczba(r.close), show: (r) => liczba(r.close) },
  { id: 'min', label: 'Min', num: true, group: 'Poprzednia sesja', width: '64px', get: (r) => r.min ?? -1, text: (r) => liczba(r.min), show: (r) => liczba(r.min) },
  { id: 'max', label: 'Max', num: true, group: 'Poprzednia sesja', width: '64px', get: (r) => r.max ?? -1, text: (r) => liczba(r.max), show: (r) => liczba(r.max) },
  { id: 'avg', label: 'Średni', num: true, group: 'Poprzednia sesja', width: '64px', get: (r) => r.avg ?? -1, text: (r) => liczba(r.avg), show: (r) => liczba(r.avg) },
  { id: 'vol', label: 'Wolumen', num: true, group: 'Poprzednia sesja', width: '72px', get: (r) => r.vol ?? -1, text: (r) => liczba(r.vol, 0), show: (r) => liczba(r.vol, 0) },
];

const TYPY: Notowana['type'][] = ['Korporacyjne', 'Skarbowe', 'Komunalne', 'Listy zastawne'];

export function OfertaObligacje({ startTyp = 'Korporacyjne' }: { startTyp?: Notowana['type'] } = {}) {
  const [typ, setTyp] = useState<string>(startTyp);
  const [q, setQ] = useState('');
  const [obrot, setObrot] = useState(false);
  const rows = NOTOWANE.filter(
    (r) => r.type === typ && `${r.issuer} ${r.ticker}`.toLowerCase().includes(q.trim().toLowerCase()) && (!obrot || r.vol !== null)
  );
  /* emitent i papier w jednej kolumnie (kod na gorze, emitent i seria pod nim) — tabela miesci sie bez przewijania */
  const cols: Col<Notowana>[] = [
    {
      id: 'paper',
      label: 'Papier',
      width: 'minmax(200px, 1fr)',
      get: (r) => r.ticker,
      text: (r) => `${r.ticker} · ${r.issuer}`,
      show: (r) => <Nazwa a={r.ticker} b={`${r.issuer}${r.series ? ` · seria ${r.series}` : ''}`} />,
    },
    { id: 'ref', label: 'Kurs odn.', num: true, width: '84px', get: (r) => r.ref, text: (r) => liczba(r.ref), show: (r) => <strong className="otStrong">{liczba(r.ref)}</strong> },
    ...sesja<Notowana>(),
    { id: 'coupon', label: 'Oprocentowanie', num: true, width: '108px', get: (r) => r.coupon ?? -1, text: (r) => (r.coupon === null ? '–' : `${liczba(r.coupon)}%`), show: (r) => (r.coupon === null ? '–' : <strong className="otStrong">{liczba(r.coupon)}%</strong>) },
    { id: 'maturity', label: 'Wykup', num: true, width: '88px', get: (r) => dataKey(r.maturity), text: (r) => r.maturity, show: (r) => r.maturity },
  ];
  return (
    <Tabela
      tytul="Obligacje notowane"
      aktualizacja="19.11.2026, 15:42"
      lewa={<Pills items={TYPY} value={typ} onChange={setTyp} />}
      prawa={
        <>
          <Szukaj value={q} onChange={setQ} placeholder="Szukaj papieru lub ISIN" />
          <Filtry
            pola={['Typ obligacji', 'Emitent', 'Waluta']}
            aktywne={obrot ? 1 : 0}
            wyniki={rows.length}
            extra={
              <div className="otDrawer__extra">
                <RangeInput label="Data wykupu" />
                <RangeInput label="Oprocentowanie (%)" />
                <Checkbox checked={obrot} onChange={setObrot} label="Tylko z obrotem na ostatniej sesji" />
              </div>
            }
          />
        </>
      }
      cols={cols}
      rows={rows}
      rowKey={(r) => r.ticker}
      stopka="Kursy w % wartości nominalnej."
      licznik={`${rows.length} z 412 serii`}
      jednostka="serii"
      plik="oferta-obligacje"
    />
  );
}

export function OfertaCertyfikaty() {
  const [q, setQ] = useState('');
  const rows = CERTYFIKATY.filter((r) => `${r.fund} ${r.ticker}`.toLowerCase().includes(q.trim().toLowerCase()));
  type C = (typeof CERTYFIKATY)[number];
  const premia = (r: C) => ((r.ref - r.wanci) / r.wanci) * 100;
  const cols: Col<C>[] = [
    { id: 'fund', label: 'Fundusz', width: 'minmax(220px, 1fr)', get: (r) => r.fund, text: (r) => `${r.fund} · ${r.ticker}`, show: (r) => <Nazwa a={r.fund} b={r.ticker} /> },
    { id: 'ref', label: 'Kurs odn.', num: true, width: '84px', get: (r) => r.ref, text: (r) => liczba(r.ref), show: (r) => <strong className="otStrong">{liczba(r.ref)}</strong> },
    ...sesja<C>(),
    { id: 'wanci', label: 'WANCI', num: true, width: '100px', get: (r) => r.wanci, text: (r) => liczba(r.wanci), show: (r) => <Nazwa a={liczba(r.wanci)} b={r.wanciDate} right /> },
    {
      id: 'premia',
      label: 'Premia / dyskonto',
      num: true,
      width: '124px',
      get: premia,
      text: (r) => znak(premia(r)),
      show: (r) => <Nazwa a={znak(premia(r))} b={premia(r) >= 0 ? 'premia' : 'dyskonto'} right tone={premia(r) >= 0 ? 'pos' : 'neg'} />,
    },
  ];
  return (
    <Tabela
      tytul="Certyfikaty FIZ notowane"
      aktualizacja="dziś, 10:38 · dane z GPW Catalyst"
      prawa={
        <>
          <Szukaj value={q} onChange={setQ} placeholder="Szukaj funduszu lub ISIN" />
          <Filtry pola={['Fundusz / TFI', 'Waluta']} wyniki={rows.length} />
        </>
      }
      cols={cols}
      rows={rows}
      rowKey={(r) => r.ticker}
      stopka="WANCI wyceniany okresowo zgodnie ze statutem funduszu — przy niskich obrotach premia i dyskonto mogą być nieaktualne."
      licznik={`${rows.length} z 38 certyfikatów`}
      jednostka="certyfikatów"
      plik="oferta-certyfikaty-fiz"
    />
  );
}
