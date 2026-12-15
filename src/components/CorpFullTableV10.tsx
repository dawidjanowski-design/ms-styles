import { useEffect, useLayoutEffect, useMemo, useRef, useState, type PointerEvent as RPointerEvent, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { CORP_ISSUERS, CORP_SERIES_DETAIL, type Serie } from '../data/corpV10';
import { jednostka, kwota, procent, serieW, w } from '../data/corpMath';
import type { Currency } from '../data/currencies';
import { Pills } from './ui';
import { ChevronDown, Download, Sliders, X } from '../icons/Feather';

/* Nr 10: „Pełna tabela” struktury obligacji na calym ekranie. Na karcie
   zostaje skrot (emitent albo seria, szesc kolumn); tutaj kazda seria ma
   wszystkie kolumny, a w trybie Emitenci serie stoja pod swoim emitentem
   z podsumowaniem w wierszu grupy. Sortowanie dziala w obrebie grup. */

type Col = {
  id: string;
  label: string;
  num?: boolean;
  get: (s: Serie) => string | number;
  show: (s: Serie) => string;
  /** druga, szara linia pod wartoscia */
  sub?: (s: Serie) => string;
};

const dataKey = (d: string) => d.split('.').reverse().join('');

/* Stale szerokosci kolumn — naglowek, wiersze i „Razem” w jednej siatce;
   przy wylaczonych kolumnach siatka sklada sie z pozostalych. */
const SZER: Record<string, string> = {
  name: 'minmax(220px, 1fr)',
  count: '64px',
  coupon: '150px',
  rate: '96px',
  next: '108px',
  maturity: '96px',
  nominal: '150px',
  unit: '150px',
  price: '84px',
  value: '150px',
  interest: '160px',
  cost: '150px',
  intAll: '200px',
  intNow: '200px',
  profit: '150px',
  real: '150px',
  realP: '120px',
  unreal: '150px',
  unrealP: '140px',
  ret: '150px',
  share: '72px',
};

/** kwota z groszami (kwota() zaokragla do pelnych zlotych) */
const kwotaDokl = (v: number) => v.toFixed(2).replace('.', ',').replace(/\B(?=(\d{3})+(?!\d))/g, ' ');

export function CorpFullTableV10({
  open,
  currency,
  onClose,
  onOpenIssuer,
  onOpenSeries,
  flat = false,
  scope,
}: {
  /** przelaczniki rachunkow i walut z ekranu (nr 12/13) */
  scope?: ReactNode;
  /** nr 12/13: domyslnie serie, w trybie Emitenci same wiersze emitentow */
  flat?: boolean;
  open: boolean;
  currency: Currency;
  onClose: () => void;
  onOpenIssuer: (issuer: string) => void;
  onOpenSeries: (id: string) => void;
}) {
  const [grouping, setGrouping] = useState(flat ? 'Serie' : 'Emitenci');
  const [sort, setSort] = useState<{ col: string; dir: 1 | -1 }>({ col: 'value', dir: -1 });
  const closeRef = useRef<HTMLButtonElement>(null);
  const [menu, setMenu] = useState(false);
  /* Nr 12/13: kolumny wlaczane i wylaczane z menu ustawien. */
  const [ukryte, setUkryte] = useState<string[]>([]);
  const [kolMenu, setKolMenu] = useState(false);
  /* Kolejnosc kolumn — naglowki przeciaga sie mysza (pierwsza stoi w miejscu). */
  const [kolejnosc, setKolejnosc] = useState<string[]>([]);
  const [ciagniety, setCiagniety] = useState<string | null>(null);
  const tabelaRef = useRef<HTMLDivElement>(null);
  /* aktualna kolejnosc kolumn (bez pierwszej) — dla obslugi wskaznika */
  const porzadekRef = useRef<string[]>([]);
  /* pozycje komorek sprzed zmiany kolejnosci — do animacji zamiany (FLIP) */
  const pozycjeRef = useRef<Map<string, number> | null>(null);
  const bezKlikuRef = useRef(false);
  const zmierz = () => {
    const m = new Map<string, number>();
    (tabelaRef.current?.querySelectorAll('.ftRow') ?? []).forEach((row: Element, r: number) =>
      (row.querySelectorAll('[data-col]') as NodeListOf<HTMLElement>).forEach((el) => m.set(`${r}:${el.dataset.col}`, el.getBoundingClientRect().left))
    );
    return m;
  };
  useLayoutEffect(() => {
    const stare = pozycjeRef.current;
    pozycjeRef.current = null;
    if (!stare || !tabelaRef.current) return;
    tabelaRef.current.querySelectorAll('.ftRow').forEach((row: Element, r: number) =>
      (row.querySelectorAll('[data-col]') as NodeListOf<HTMLElement>).forEach((el) => {
        const przed = stare.get(`${r}:${el.dataset.col}`);
        if (przed === undefined) return;
        const dx = przed - el.getBoundingClientRect().left;
        if (!dx) return;
        el.style.transition = 'none';
        el.style.transform = `translateX(${dx}px)`;
        void el.offsetWidth;
        el.style.transition = 'transform 220ms var(--ease)';
        el.style.transform = '';
      })
    );
  }, [kolejnosc]);
  /* Przeciaganie naglowka: kolumna podswietlona na calej wysokosci, a sasiednie
     zamieniaja sie miejscami na zywo, gdy wskaznik minie srodek sasiada. */
  const chwyc = (e: RPointerEvent, id: string) => {
    if (!flat || id === 'name' || e.button !== 0) return;
    const x0 = e.clientX;
    let ruszony = false;
    const ruch = (ev: PointerEvent) => {
      if (!ruszony) {
        if (Math.abs(ev.clientX - x0) < 4) return;
        ruszony = true;
        setCiagniety(id);
        document.body.classList.add('is-colDrag');
      }
      const ths = [...((tabelaRef.current?.querySelectorAll('.ftRow--head [data-col]') ?? []) as NodeListOf<HTMLElement>)].filter(
        (el) => el.dataset.col !== 'name'
      );
      const ids = porzadekRef.current;
      const skad = ids.indexOf(id);
      for (const el of ths) {
        const cel = el.dataset.col!;
        if (cel === id) continue;
        const r = el.getBoundingClientRect();
        const srodek = r.left + r.width / 2;
        const dokad = ids.indexOf(cel);
        if (dokad < 0) continue;
        const wPrawo = dokad > skad && ev.clientX > srodek && ev.clientX < r.right + 8;
        const wLewo = dokad < skad && ev.clientX < srodek && ev.clientX > r.left - 8;
        if (wPrawo || wLewo) {
          const nowe = ids.filter((x) => x !== id);
          nowe.splice(dokad, 0, id);
          porzadekRef.current = nowe;
          pozycjeRef.current = zmierz();
          setKolejnosc(nowe);
          break;
        }
      }
    };
    const koniec = () => {
      window.removeEventListener('pointermove', ruch);
      window.removeEventListener('pointerup', koniec);
      document.body.classList.remove('is-colDrag');
      if (ruszony) {
        bezKlikuRef.current = true;
        setTimeout(() => (bezKlikuRef.current = false), 0);
      }
      setCiagniety(null);
    };
    window.addEventListener('pointermove', ruch);
    window.addEventListener('pointerup', koniec);
  };
  const kolRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!kolMenu) return;
    const out = (e: MouseEvent) => !kolRef.current?.contains(e.target as Node) && setKolMenu(false);
    document.addEventListener('mousedown', out);
    return () => document.removeEventListener('mousedown', out);
  }, [kolMenu]);
  const menuRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!menu) return;
    const out = (e: MouseEvent) => !menuRef.current?.contains(e.target as Node) && setMenu(false);
    document.addEventListener('mousedown', out);
    return () => document.removeEventListener('mousedown', out);
  }, [menu]);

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

  const serie = serieW(currency);
  const total = serie.reduce((a, s) => a + w(s, 'value', currency), 0);

  const kupon = (s: Serie) => (w(s, 'nominal', currency) * s.coupon) / 400;
  /* Wynik pozycji. Kwoty w danych sa w PLN — przeliczam je kursem serii
     (wartosc nominalna w wybranej walucie / w PLN).
     zrealizowany = wyplacone odsetki (wszystkie), niezrealizowany = wartosc
     biezaca - koszt nabycia, zysk = oba, procenty i stopa zwrotu wzgledem kosztu. */
  const kurs = (s: Serie) => (s.nominal ? w(s, 'nominal', currency) / s.nominal : 1);
  const koszt = (s: Serie) => (s.cost ?? s.nominal) * kurs(s);
  const odsAll = (s: Serie) => (s.interestAll ?? 0) * kurs(s);
  const odsNow = (s: Serie) => (s.interestNow ?? 0) * kurs(s);
  const zreal = (s: Serie) => odsAll(s);
  const niezreal = (s: Serie) => w(s, 'value', currency) - koszt(s);
  const zysk = (s: Serie) => zreal(s) + niezreal(s);
  const zl = (v: number) => kwota(v, currency);
  const zlZnak = (v: number) => `${v > 0 ? '+' : v < 0 ? '−' : ''}${kwota(Math.abs(v), currency)}`;
  const pZnak = (v: number) => `${v > 0 ? '+' : v < 0 ? '−' : ''}${procent(Math.abs(v))}`;
  const doKosztu = (v: number, k: number) => (k ? (v / k) * 100 : 0);

  const cols: Col[] = useMemo(
    () => [
      { id: 'name', label: 'Seria', get: (s) => s.ticker, show: (s) => `${s.ticker} · ${s.name}` },
      { id: 'count', label: 'Liczba', num: true, get: (s) => s.count, show: (s) => String(s.count) },
      /* Pod procentem rodzaj oprocentowania (np. WIBOR 3M + 4,10), szarym jak kod pod seria. */
      { id: 'coupon', label: 'Oprocentowanie', num: true, get: (s) => s.coupon, show: (s) => procent(s.coupon), sub: (s) => s.base ?? 'Stałe' },
      { id: 'rate', label: 'Rentowność', num: true, get: (s) => s.rate, show: (s) => procent(s.rate) },
      { id: 'next', label: 'Najbl. odsetki', num: true, get: (s) => dataKey(s.nextCoupon ?? '99.99.9999'), show: (s) => s.nextCoupon ?? '—' },
      /* Kwota najblizszej wyplaty: kupon kwartalny od wartosci nominalnej (oprocentowanie / 4). */
      { id: 'interest', label: 'Wartość najbl. odsetek', num: true, get: (s) => kupon(s), show: (s) => kwotaDokl(kupon(s)) + ` ${jednostka(currency)}` },
      { id: 'maturity', label: 'Wykup', num: true, get: (s) => dataKey(s.maturity), show: (s) => s.maturity },
      { id: 'nominal', label: 'Wartość nominalna', num: true, get: (s) => w(s, 'nominal', currency), show: (s) => kwota(w(s, 'nominal', currency), currency) },
      /* Nominal jednej obligacji: wartosc nominalna / liczba sztuk. */
      { id: 'unit', label: 'Nominał jednostkowy', num: true, get: (s) => w(s, 'nominal', currency) / s.count, show: (s) => `${kwotaDokl(w(s, 'nominal', currency) / s.count)} ${jednostka(currency)}` },
      /* Kurs w % nominalu: wartosc biezaca / wartosc nominalna. */
      { id: 'price', label: 'Kurs', num: true, get: (s) => w(s, 'value', currency) / w(s, 'nominal', currency), show: (s) => procent((w(s, 'value', currency) / w(s, 'nominal', currency)) * 100) },
      { id: 'value', label: 'Wartość bieżąca', num: true, get: (s) => w(s, 'value', currency), show: (s) => kwota(w(s, 'value', currency), currency) },
      { id: 'cost', label: 'Koszt nabycia', num: true, get: koszt, show: (s) => zl(koszt(s)) },
      { id: 'intAll', label: 'Wypłacone odsetki — wszystkie', num: true, get: odsAll, show: (s) => zl(odsAll(s)) },
      { id: 'intNow', label: 'Wypłacone odsetki — aktualne', num: true, get: odsNow, show: (s) => zl(odsNow(s)) },
      { id: 'profit', label: 'Zysk z pozycji', num: true, get: zysk, show: (s) => zlZnak(zysk(s)) },
      { id: 'real', label: 'Zrealizowany', num: true, get: zreal, show: (s) => zlZnak(zreal(s)) },
      { id: 'realP', label: 'Zrealizowany %', num: true, get: (s) => doKosztu(zreal(s), koszt(s)), show: (s) => pZnak(doKosztu(zreal(s), koszt(s))) },
      { id: 'unreal', label: 'Niezrealizowany', num: true, get: niezreal, show: (s) => zlZnak(niezreal(s)) },
      { id: 'unrealP', label: 'Niezrealizowany %', num: true, get: (s) => doKosztu(niezreal(s), koszt(s)), show: (s) => pZnak(doKosztu(niezreal(s), koszt(s))) },
      { id: 'ret', label: 'Stopa zwrotu pozycji', num: true, get: (s) => doKosztu(zysk(s), koszt(s)), show: (s) => pZnak(doKosztu(zysk(s), koszt(s))) },
      { id: 'share', label: 'Udział', num: true, get: (s) => w(s, 'value', currency), show: (s) => (total ? procent((w(s, 'value', currency) / total) * 100) : '—') },
    ],
    [currency, total, flat]
  );

  if (!open) return null;
  const poz = (id: string) => {
    const i = kolejnosc.indexOf(id);
    return i < 0 ? cols.findIndex((c) => c.id === id) : i;
  };
  const uporzadkowane = [cols[0], ...cols.slice(1).sort((a, b) => poz(a.id) - poz(b.id))];
  const widoczne = uporzadkowane.filter((c) => !ukryte.includes(c.id));
  porzadekRef.current = uporzadkowane.slice(1).map((c) => c.id);
  const siatka = widoczne.map((c) => SZER[c.id]).join(' ');

  const col = cols.find((c) => c.id === sort.col) ?? cols[0];
  const sorted = (list: Serie[]) =>
    [...list].sort((a, b) => {
      const x = col.get(a);
      const y = col.get(b);
      return x === y ? 0 : (x > y ? 1 : -1) * sort.dir;
    });
  const sortuj = (id: string) =>
    setSort((s) => (s.col === id ? { col: id, dir: s.dir === 1 ? -1 : 1 } : { col: id, dir: id === 'name' ? 1 : -1 }));

  const sumOf = (list: Serie[], pole: 'value' | 'nominal' | 'interest12m') =>
    list.reduce((a, s) => a + w(s, pole, currency), 0);
  const wazona = (list: Serie[], pole: 'rate' | 'coupon') => {
    const v = sumOf(list, 'value');
    return v ? list.reduce((a, s) => a + s[pole] * w(s, 'value', currency), 0) / v : 0;
  };
  const najblizsza = (list: Serie[], get: (s: Serie) => string | undefined) =>
    list.map(get).filter(Boolean).sort((a, b) => dataKey(a!).localeCompare(dataKey(b!)))[0] ?? '—';

  /* Wiersz zbiorczy: grupa emitenta albo „Razem”. */
  const agg = (list: Serie[]) => ({
    count: String(list.reduce((a, s) => a + s.count, 0)).replace(/\B(?=(\d{3})+(?!\d))/g, ' '),
    coupon: procent(wazona(list, 'coupon')),
    rate: procent(wazona(list, 'rate')),
    next: najblizsza(list, (s) => s.nextCoupon),
    maturity: najblizsza(list, (s) => s.maturity),
    nominal: kwota(sumOf(list, 'nominal'), currency),
    unit: '—',
    price: sumOf(list, 'nominal') ? procent((sumOf(list, 'value') / sumOf(list, 'nominal')) * 100) : '—',
    value: kwota(sumOf(list, 'value'), currency),
    interest: `${kwotaDokl(list.reduce((a, s) => a + kupon(s), 0))} ${jednostka(currency)}`,
    share: total ? procent((sumOf(list, 'value') / total) * 100) : '—',
    ...(() => {
      const S = (f: (s: Serie) => number) => list.reduce((a, s) => a + f(s), 0);
      const k = S(koszt);
      return {
        cost: zl(k),
        intAll: zl(S(odsAll)),
        intNow: zl(S(odsNow)),
        profit: zlZnak(S(zysk)),
        real: zlZnak(S(zreal)),
        realP: pZnak(doKosztu(S(zreal), k)),
        unreal: zlZnak(S(niezreal)),
        unrealP: pZnak(doKosztu(S(niezreal), k)),
        ret: pZnak(doKosztu(S(zysk), k)),
      };
    })(),
  });

  const issuers = [...new Set(serie.map((s) => s.issuer))]
    .map((name) => ({ name, list: serie.filter((s) => s.issuer === name) }))
    .sort((a, b) => {
      if (sort.col === 'name') return a.name.localeCompare(b.name) * sort.dir;
      const x = col.get(sorted(a.list)[0]);
      const y = col.get(sorted(b.list)[0]);
      return sort.col === 'value' || sort.col === 'share'
        ? (sumOf(a.list, 'value') - sumOf(b.list, 'value')) * sort.dir
        : x === y ? 0 : (x > y ? 1 : -1) * sort.dir;
    });

  const seriesRow = (s: Serie, nested: boolean) => {
    const link = Boolean(CORP_SERIES_DETAIL[s.id]);
    const go = () => {
      onClose();
      onOpenSeries(s.id);
    };
    return (
      <div
        className={`ftRow ${nested ? 'ftRow--nested' : ''} ${link ? 'ftRow--link' : ''}`}
        key={s.id}
        role={link ? 'link' : undefined}
        tabIndex={link ? 0 : undefined}
        onClick={link ? go : undefined}
        onKeyDown={link ? (e) => e.key === 'Enter' && go() : undefined}
      >
        <span className="ftRow__name">
          {flat ? `${s.issuer} · ${s.name}` : cols[0].show(s)}
          <span className="ftRow__sub">
            {flat ? `${s.ticker} · ${s.cur}` : nested ? s.base ?? '' : `${s.issuer}${s.base ? ` · ${s.base}` : ''}`}
          </span>
        </span>
        {widoczne.slice(1).map((c) => (
          <span
            className={`ftRow__cell ${c.num ? 'is-num' : ''} ${c.sub ? 'ftRow__cell--stack' : ''} ${ciagniety === c.id ? 'is-dragCol' : ''}`}
            key={c.id}
            data-col={c.id}
          >
            {c.show(s)}
            {c.sub && <span className="ftRow__sub">{c.sub(s)}</span>}
          </span>
        ))}
      </div>
    );
  };

  const aggRow = (key: string, title: string, sub: string, list: Serie[], kind: 'group' | 'total', onOpen?: () => void) => {
    const a = agg(list);
    return (
      <div
        className={`ftRow ftRow--${kind} ${onOpen ? 'ftRow--link' : ''}`}
        key={key}
        role={onOpen ? 'link' : undefined}
        tabIndex={onOpen ? 0 : undefined}
        onClick={onOpen}
        onKeyDown={onOpen ? (e) => e.key === 'Enter' && onOpen() : undefined}
      >
        <span className="ftRow__name">
          {title}
          <span className="ftRow__sub">{sub}</span>
        </span>
        {widoczne.slice(1).map((c) => [c, a[c.id as keyof typeof a]] as const).map(([c, v]) => (
          <span className={`ftRow__cell ${c.num ? 'is-num' : ''} ${ciagniety === c.id ? 'is-dragCol' : ''}`} key={c.id} data-col={c.id}>
            {v}
          </span>
        ))}
      </div>
    );
  };

  /* Eksport widocznej tabeli: CSV, XLS albo XML. XLS i XML to arkusz
     SpreadsheetML — oba otwieraja sie w Excelu. */
  const eksport = (format: 'CSV' | 'XLS' | 'XML') => {
    const naglowek = [grouping === 'Emitenci' ? 'Emitent' : 'Seria', 'Kod', 'Waluta', ...widoczne.slice(1).flatMap((c) => (c.sub ? [c.label, 'Rodzaj oprocentowania'] : [c.label]))];
    const dane =
      grouping === 'Serie'
        ? sorted(serie).map((x) => [`${x.issuer} · ${x.name}`, x.ticker, x.cur, ...widoczne.slice(1).flatMap((c) => (c.sub ? [c.show(x), c.sub(x)] : [c.show(x)]))])
        : issuers.map((g) => {
            const a = agg(g.list);
            return [g.name, '', '', ...widoczne.slice(1).flatMap((c) => (c.sub ? [a[c.id as keyof typeof a], ''] : [a[c.id as keyof typeof a]]))];
          });
    const tabela = [naglowek, ...dane];
    let tresc: string;
    let typ: string;
    if (format === 'CSV') {
      const pole = (v: string) => (/[";\n]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v);
      tresc = '\uFEFF' + tabela.map((r) => r.map(pole).join(';')).join('\r\n');
      typ = 'text/csv';
    } else {
      const esc = (v: string) => v.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
      const wiersz = (cells: string[]) =>
        `<Row>${cells.map((c) => `<Cell><Data ss:Type="String">${esc(c)}</Data></Cell>`).join('')}</Row>`;
      tresc =
        '<?xml version="1.0" encoding="UTF-8"?>\n<?mso-application progid="Excel.Sheet"?>\n' +
        '<Workbook xmlns="urn:schemas-microsoft-com:office:spreadsheet" xmlns:ss="urn:schemas-microsoft-com:office:spreadsheet">' +
        `<Worksheet ss:Name="Struktura portfela"><Table>${tabela.map(wiersz).join('')}</Table></Worksheet></Workbook>`;
      typ = format === 'XLS' ? 'application/vnd.ms-excel' : 'application/xml';
    }
    const url = URL.createObjectURL(new Blob([tresc], { type: typ }));
    const a = document.createElement('a');
    a.href = url;
    a.download = `struktura-portfela-${grouping.toLowerCase()}.${format.toLowerCase()}`;
    a.click();
    URL.revokeObjectURL(url);
    setMenu(false);
  };

  return createPortal(
    <div
      ref={tabelaRef}
      className="ft"
      role="dialog"
      aria-modal="true"
      aria-labelledby="ftTitle"
      style={{ ['--ft-cols' as string]: siatka }}
    >
      <header className="ft__head">
        <div className="ft__titleBlock">
          <h2 className="ft__title" id="ftTitle">
            Struktura portfela
          </h2>
          <span className="ft__sub">
            Obligacje korporacyjne · {issuers.length} emitentów · {serie.length} serii
          </span>
        </div>
        <div className="ft__actions">
          {scope}
          {scope && <span className="ft__sep" aria-hidden="true" />}
          <Pills items={flat ? ['Serie', 'Emitenci'] : ['Emitenci', 'Serie']} value={grouping} onChange={setGrouping} />
          {flat && (
            <>
            <div className="acctFilter ftExport" ref={kolRef}>
              <button
                type="button"
                className="btn ftCols__btn"
                aria-label="Kolumny"
                title="Kolumny"
                aria-haspopup="true"
                aria-expanded={kolMenu}
                onClick={() => setKolMenu((v) => !v)}
              >
                <Sliders size={14} />
              </button>
              {kolMenu && (
                <div className="acctFilter__menu ftExport__menu ftCols__menu" role="group" aria-label="Widoczne kolumny">
                  {uporzadkowane.slice(1).map((c) => {
                    const on = !ukryte.includes(c.id);
                    return (
                      <label key={c.id} className={`acctFilter__item ${on ? 'is-on' : ''}`}>
                        <input
                          type="checkbox"
                          checked={on}
                          onChange={() => setUkryte((u) => (on ? [...u, c.id] : u.filter((x) => x !== c.id)))}
                        />
                        <span className="acctFilter__box" aria-hidden="true">
                          <svg width="12" height="12" viewBox="0 0 12 12">
                            <path d="M2.5 6.2 5 8.5l4.5-5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                          </svg>
                        </span>
                        <span className="acctFilter__text">
                          <span className="acctFilter__name">{c.label}</span>
                        </span>
                      </label>
                    );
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
            </>
          )}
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
                    className={`ftRow__th ${c.num ? 'is-num' : ''} ${sort.col === c.id ? 'is-active' : ''} ${
                      ciagniety === c.id ? 'is-dragCol' : ''
                    } ${flat && c.id !== 'name' ? 'is-movable' : ''}`}
                    onClick={() => !bezKlikuRef.current && sortuj(c.id)}
                    onPointerDown={(e) => chwyc(e, c.id)}
                    aria-sort={sort.col === c.id ? (sort.dir === 1 ? 'ascending' : 'descending') : undefined}
                  >
                    {c.id === 'name' && grouping === 'Emitenci' ? (flat ? 'Emitent' : 'Emitent / seria') : c.label}
                    <ChevronDown size={12} className={`ftRow__sort ${sort.col === c.id && sort.dir === 1 ? 'is-up' : ''}`} />
                  </button>
                ))}
              </div>

              {grouping === 'Serie'
                ? sorted(serie).map((s) => seriesRow(s, false))
                : issuers.map((g) => (
                    <div className={`ftGroup ${flat ? 'ftGroup--flat' : ''}`} key={g.name}>
                      {aggRow(
                        g.name,
                        g.name,
                        `${g.list.length} ${g.list.length === 1 ? 'seria' : g.list.length < 5 ? 'serie' : 'serii'}`,
                        g.list,
                        'group',
                        CORP_ISSUERS[g.name]
                          ? () => {
                              onClose();
                              onOpenIssuer(g.name);
                            }
                          : undefined
                      )}
                      {!flat && sorted(g.list).map((s) => seriesRow(s, true))}
                    </div>
                  ))}
            </div>
          </div>
          <div className="corpShell__foot">
            <div className="ftTable">
              {aggRow('razem', 'Razem', `${issuers.length} emitentów · ${serie.length} serii`, serie, 'total')}
            </div>
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
}
