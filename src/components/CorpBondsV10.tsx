import { useOpsNav } from './opsNav';
/* Obligacje korporacyjne w stylistyce nr 10 — wireframe B01 (Figma 1121:2941).
   Osobny komponent, a nie rozgalezienia w AssetDetail: ten ekran ma inny
   uklad sekcji i wlasne dane, wiec mieszanie go z poprzednia wersja
   zrobiloby z obu nieczytelna plataninke. */

import { useEffect, useRef, useState, type ReactNode } from 'react';
import { LoadMore } from './LoadMore';
import { useTelefon } from './useTelefon';
import {
  CORP_CLOSED,
  CORP_CLOSED_TOTAL,
  CORP_FLOWS,
  CORP_FLOWS_FILTERS,
  CORP_HEAD,
  CORP_ISSUERS,
  CORP_OPS,
  CORP_SERIES,
  CORP_SERIES_DETAIL,
  CORP_OPS_FILTERS,
  CORP_OPS_FOOT,
  CORP_WIDGETS_OKRES,
  type Metric,
  type Widget,
} from '../data/corpV10';
import {
  jednostka,
  kwota,
  odmiana,
  podsumowanie,
  serieW,
  ustawSerie,
  procent,
  wiersze,
  w,
  type Wiersz,
} from '../data/corpMath';
import { CURRENCIES, type Currency } from '../data/currencies';
import { Amount, Pills, RollText } from './ui';
import { CorpFullTableV10 } from './CorpFullTableV10';
import { AccountFilterV10, type AccountOption } from './AccountFilterV10';
import { useScreenBarV10 } from './ScreenBarV10';
import { DropdownV10 } from './DropdownV10';
import { DateRangeV10 } from './DateRangeV10';
import { IssuerMosaicV10 } from './IssuerMosaicV10';
import { CORP_SERIES_MANY, CORP_SERIES_ONE } from '../data/corpManyV10';
import { OpStatus, OpType } from './OpsBitsV10';
import { CASH, V10_ALLOCATION, V10_NAMES } from '../data/portfolio';
import { DETAIL_ASSETS, META, TrendValue } from './Portfolio';

/* Rachunki z obligacjami korporacyjnymi. Seria bez rozbicia na rachunki
   lezy na Glownym (·6858). Liczba serii liczona z danych. */
const KONTA: { id: string; name: string; number: string; key: string }[] = [
  { id: 'glowny', name: 'Główny', number: '00-00-006858', key: '·6858' },
  { id: 'emisje', name: 'Na emisje', number: '00-00-007432', key: '·7432' },
  { id: 'oki', name: 'OKI', number: '00-00-009120', key: '·9120' },
  { id: 'ike', name: 'IKE', number: '00-00-007431', key: '·7431' },
];
const ACCOUNT_OPTIONS: AccountOption[] = KONTA.map((k) => {
  const n = CORP_SERIES.filter((s) =>
    s.accounts ? s.accounts.some((a) => a.account.endsWith(k.key)) : k.key === '·6858'
  ).length;
  return { id: k.id, name: k.name, number: k.number, meta: `${n} ${n === 1 ? 'seria' : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 10 || n % 100 >= 20) ? 'serie' : 'serii'}` };
});
import {
  Check,
  ChevronDown,
  ChevronRight,
  ChevronUp,
  Download,
  Maximize2,
  MoreHorizontal,
  Plus,
  SortNone,
} from '../icons/Feather';

/* Kolor klasy z palety nr 2 — ten sam, co na wykresie portfela. Odsetki
   to jego rozcienczona wersja, a nie szarosc: oba slupki mowia o tej samej
   klasie, roznia sie rodzajem przeplywu. */
const SEG = 'var(--c-corp)';
/* Odsetki w osobnym kolorze — od razu widac, ktory miesiac to wykup, a ktory kupon. */
const SEG_SOFT = 'var(--c-interest, var(--c-corp-soft))';

/* Jeden wykres, slupki jeden na drugim: odsetki u dolu, wykup nad nimi.
   Odsetki sa o dwa rzedy wielkosci mniejsze od wykupow, wiec dostaja
   minimalna wysokosc — inaczej w miesiacu bez wykupu nie byloby czego
   ogladac. Dokladne kwoty czyta dymek. */
const OS_MAX = 900000;
const MIN_ODS = 8;
const ODS_MAX = Math.max(...CORP_FLOWS.map((m) => m.interest));

function Select({ label }: { label: string }) {
  return (
    <button type="button" className="selectBtn">
      {label}
      <ChevronDown size={14} className="icon--muted" />
    </button>
  );
}

/* ------------------------------ podsumowanie ------------------------------ */

/* Tresc z makiety 1264:4724: wartosc wiodaca z pigulka zmiany, cztery
   metryki wyniku z podpisami, trzy metryki portfela bez podpisow, a pod
   kreska liczniki skladu i najblizsze zdarzenia. */
/* Chevron przy tytule: lista klas aktywow z kwotami. Wlasny ekran ma na razie
   tylko ta klasa — pozostale sa przygaszone. */
export function ClassSwitch({
  onBack,
  compact,
  current = 'corp',
  title = CORP_HEAD.title,
  onOpenClass,
}: {
  onBack: () => void;
  compact?: boolean;
  /** klasa tego ekranu (corp / skarb) */
  current?: string;
  title?: string;
  /** przejscie na ekran innej klasy z wlasnym widokiem */
  onOpenClass?: (id: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const out = (e: MouseEvent) => !ref.current?.contains(e.target as Node) && setOpen(false);
    const key = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    document.addEventListener('mousedown', out);
    document.addEventListener('keydown', key);
    return () => {
      document.removeEventListener('mousedown', out);
      document.removeEventListener('keydown', key);
    };
  }, [open]);
  const klasy = V10_ALLOCATION.filter((a) => a.id !== CASH.id);
  return (
    <div className={`classSw ${compact ? 'classSw--compact' : ''}`} ref={ref}>
      {/* Ten sam przelacznik w pasku przy przewijaniu — mniejszy, bez h1. */}
      {compact ? (
        <button type="button" className="classSw__btn" aria-expanded={open} onClick={() => setOpen((o) => !o)}>
          {title}
          <ChevronDown size={14} className="corpHead__chev" />
        </button>
      ) : (
        <h1 className="corpHead__title">
          <button type="button" className="classSw__btn" aria-expanded={open} onClick={() => setOpen((o) => !o)}>
            {title}
            <ChevronDown size={18} className="corpHead__chev" />
          </button>
        </h1>
      )}
      {open && (
        <div className="classSw__menu" role="group" aria-label="Klasy aktywów">
          {klasy.map((k) => {
            const cur = k.id === current;
            const name = V10_NAMES[k.id] ?? META[k.id].name;
            return (
              <button
                type="button"
                key={k.id}
                className={`classSw__item ${cur ? 'is-active' : ''}`}
                aria-current={cur ? 'page' : undefined}
                disabled={!cur && !((DETAIL_ASSETS.has(k.id) || k.id === 'am') && onOpenClass)}
                onClick={() => {
                  setOpen(false);
                  if (!cur) onOpenClass?.(k.id);
                }}
              >
                <span className="classSw__bar" style={{ background: META[k.id].colors['2'].card }} />
                <span className="classSw__name">{name}</span>
                <span className="classSw__value">{k.value}</span>
              </button>
            );
          })}
          <div className="classSw__foot">
            <button
              type="button"
              className="classSw__back"
              onClick={() => {
                setOpen(false);
                onBack();
              }}
            >
              Wszystkie aktywa w Portfelu
              <ChevronRight size={14} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

/* Nr 12: podsumowanie w jednej karcie, jak u emitenta (VEHIS) — wartosc
   biezaca z wynikiem, 4 + 4 metryki, liczniki i skok do zamknietych pozycji. */
export function SummaryCard({
  currency,
  calosc,
  dec,
  udzial,
  rachunki,
}: {
  currency: Currency;
  calosc: string;
  dec: string;
  udzial: string;
  rachunki: number;
}) {
  const p = podsumowanie(currency);
  /* Jeden rzad metryk: sklad i dochod z kuponow. */
  const wynikowe: Metric[] = [
    { label: 'Wartość nominalna', value: kwota(p.nominal, currency), sub: 'suma nominałów serii' },
    { label: 'Śr. oprocentowanie (ważone)', value: procent(p.coupon), sub: 'kupony, ważone wartością' },
    { label: 'Śr. rentowność (ważona)', value: procent(p.rate), sub: 'do wykupu, w skali roku' },
    { label: 'Wypłacone odsetki 12M', value: kwota(p.odsetki, currency), sub: 'ostatnie 12 miesięcy' },
  ];
  const kafelek = (m: Metric) => (
    <div className="resultStat" key={m.label}>
      <span className="resultStat__label">{m.label}</span>
      <span className="resultStat__value">
        <TrendValue value={m.value} on={Boolean(m.trend)} />
      </span>
      {m.sub && <span className="resultStat__sub">{m.sub}</span>}
    </div>
  );
  return (
    <section className="resultCard">
      <div className="resultCard__lead">
        <span className="resultCard__caption">Wartość bieżąca</span>
        <div className="resultCard__amountRow">
          <Amount int={calosc} dec={`,${dec}`} className="resultCard__amount" />
        </div>
        <span className="resultCard__note resultCard__note--left">{udzial}</span>
      </div>
      <div className="divider" />
      <div className="resultCard__stats">{wynikowe.map(kafelek)}</div>
      <div className="divider" />
      <div className="corpCounters">
        <span className="corpCounter">
          Emitenci<strong>{p.emitenci}</strong>
        </span>
        <span className="corpCounter">
          Serie<strong>{p.serie}</strong>
        </span>
        <span className="corpCounter">
          Rachunki<strong>{rachunki}</strong>
        </span>
      </div>
    </section>
  );
}

function Summary({ currency }: { currency: Currency }) {
  const p = podsumowanie(currency);

  const wynikowe: Metric[] = [
    { label: 'Śr. rentowność (ważona)', value: procent(p.rate), sub: 'do wykupu, w skali roku' },
    { label: 'Wypłacone odsetki 12M', value: kwota(p.odsetki, currency), sub: 'ostatnie 12 miesięcy' },
    { label: 'Stopa zwrotu 12M', value: `${p.stopa > 0 ? '+' : ''}${procent(p.stopa)}`, sub: 'IRR, w skali roku', trend: true },
    {
      label: 'Wynik 12M',
      value: `+${kwota(p.wynik, currency)}`,
      sub: 'nominalnie, po prowizjach',
      trend: true,
    },
  ];
  /* Cztery kafelki w obu rzedach — siatka ma byc parzysta. Najblizsza
     wyplata odsetek wchodzi tu jako czwarta: to kwota w kalendarzu, wiec
     czyta sie jak metryka, a nie jak licznik skladu. */
  const portfelowe: Metric[] = [
    /* Dopiski jak w pierwszym rzedzie — kazda karta ma ten sam uklad
       (nazwa, liczba, dopisek), wiec odstepy sa rowne w obu rzedach. */
    { label: 'Wartość nominalna', value: kwota(p.nominal, currency), sub: 'suma nominałów serii' },
    { label: 'Śr. oprocentowanie (ważone)', value: procent(p.coupon), sub: 'kupony, ważone wartością' },
    { label: 'Śr. odsetki miesięczne', value: kwota(p.odsetkiMiesiecznie, currency), sub: 'odsetki 12M podzielone przez 12' },
    {
      label: 'Najbliższa wypłata odsetek',
      value: '31.12.2026',
      sub: `${CORP_SERIES.filter((x) => x.nextCoupon === '31.12.2026').length} serie`,
    },
  ];
  const liczniki: Metric[] = [
    { label: 'Emitenci', value: String(p.emitenci) },
    { label: 'Serie', value: String(p.serie) },
    { label: 'Najbliższy wykup', value: p.najblizszyWykup },
  ];

  /* Pierwszy rzad kafelkow (wynik) zawsze widoczny, drugi (metryki portfela)
     chowa sie pod „Więcej szczegółów” w stopce. */
  const [open, setOpen] = useState(false);
  const kafelek = (m: Metric) => (
    <div className="resultStat" key={m.label}>
      <span className="resultStat__label">{m.label}</span>
      <span className={`resultStat__value ${m.positive ? 'resultStat__value--pos' : ''}`}>
        {/* Wynik i stopa zwrotu ze strzalka, jak na kartach aktywow Portfela. */}
        <TrendValue value={m.value} on={Boolean(m.trend)} />
      </span>
      {m.sub && <span className="resultStat__sub">{m.sub}</span>}
    </div>
  );

  return (
    <section className="resultCard corpSummary">
      <div className="resultCard__stats">{wynikowe.map(kafelek)}</div>

      <div className={`corpMore ${open ? 'is-open' : ''}`} aria-hidden={!open}>
        <div className="corpMore__clip">
          <div className="resultCard__stats corpMore__stats" id="corpMoreDetails">
            {portfelowe.map(kafelek)}
          </div>
          {/* Liczniki skladu tez chowaja sie pod „Więcej szczegółów”. */}
          <div className="corpCounters corpMore__counters">
            {liczniki.map((c) => (
              <span className="corpCounter" key={c.label}>
                {c.label}
                <strong>{c.value}</strong>
              </span>
            ))}
          </div>
        </div>
      </div>

      <div className="corpSummary__foot">
        <button
          type="button"
          className="corpMore__toggle"
          aria-expanded={open}
          aria-controls="corpMoreDetails"
          onClick={() => setOpen((o) => !o)}
        >
          {open ? 'Mniej szczegółów' : 'Więcej szczegółów'}
          <ChevronDown size={14} className="corpMore__chev" />
        </button>
      </div>
    </section>
  );
}

/* --------------------------- struktura portfela --------------------------- */

type Sort = { col: string; dir: 1 | -1 };

/** nr 13: tyle wierszy struktury widac przed „Załaduj więcej” */
const ZWIN = 9;

function Structure({
  currency,
  onOpenIssuer,
  onOpenSeries,
  lean: leanVariant = false,
  seriesOnly = false,
  scope,
}: {
  /** rachunki i waluty — powtorzone w naglowku pelnej tabeli */
  scope?: ReactNode;
  currency: Currency;
  onOpenIssuer: (issuer: string) => void;
  onOpenSeries: (id: string) => void;
  /** nr 12: lista serii w bialej karcie */
  lean?: boolean;
  /** nr 13: ta sama tabela co w innych sekcjach, ale tylko serie */
  seriesOnly?: boolean;
}) {
  const [groupingState, setGrouping] = useState('Emitenci');
  /* Nr 12: emitentow pokazuje mozaika nad tabela — tabela tylko z seriami. */
  const grouping = leanVariant || seriesOnly ? 'Serie' : groupingState;
  /* Udzial malejaco to domyslny porzadek: najpierw to, co wazy najwiecej. */
  const [sort, setSort] = useState<Sort>({ col: 'share', dir: -1 });
  /* Kolumna wartosci ma dwie metryki — biezaca i nominalna. */
  const [metric, setMetric] = useState<'value' | 'nominal'>('value');
  /* Nr 13: przelacznik nad tabela — nominalnie (kupon, nominal) albo
     biezaco (rentownosc, wartosc biezaca). Zmienia tylko dwie kolumny. */
  const [wycena, setWycena] = useState('Nominał');
  const biezace = seriesOnly && wycena === 'Wartość';
  const nominalne = seriesOnly && !biezace;
  /* Nr 13: powyzej dziewieciu wierszy tabela zwinieta, reszta pod „Załaduj więcej”. */
  const [rozwin, setRozwin] = useState(false);
  const [menu, setMenu] = useState(false);
  /* „Pełna tabela” — wszystkie kolumny serii na calym ekranie. */
  const [full, setFull] = useState(false);

  const p = podsumowanie(currency);
  const rows = wiersze(currency, grouping);
  const suma = rows.reduce((a, r) => a + r[metric], 0);

  /* Klikniecie w ta sama kolumne odwraca kierunek, w inna — ustawia ja
     malejaco, bo przy liczbach to prawie zawsze oczekiwany pierwszy rzut. */
  const sortuj = (col: string) =>
    setSort((s) => (s.col === col ? { col, dir: s.dir === 1 ? -1 : 1 } : { col, dir: -1 }));

  const klucz = (r: Wiersz): string | number => {
    if (sort.col === 'name') return r.title.toLowerCase();
    if (sort.col === 'count') return r.countNum;
    if (sort.col === 'rate') return r.rate;
    if (sort.col === 'maturity') return r.maturity.split('.').reverse().join('');
    if (sort.col === 'nominal') return r.nominal;
    return r[metric];
  };
  const widoczne = [...rows].sort((a, b) => {
    const x = klucz(a);
    const y = klucz(b);
    if (x === y) return 0;
    return (x > y ? 1 : -1) * sort.dir;
  });

  const etykietaWartosci = metric === 'value' ? 'Wartość bieżąca' : 'Wartość nominalna';
  /* Nr 12, widok emitentow: liczba serii pod nazwa zamiast kolumny. */
  const lean = leanVariant && grouping === 'Emitenci';
  /* W tym widoku obie wartosci stoja obok siebie — glowna zawsze biezaca. */
  useEffect(() => {
    if (lean) setMetric('value');
  }, [lean]);

  const komorki = (r: Wiersz, total?: boolean) => {
    /* Wiersz emitenta albo serii z wlasna karta prowadzi do niej. */
    const doEmitenta = grouping === 'Emitenci' && Boolean(CORP_ISSUERS[r.id]);
    const doSerii = grouping === 'Serie' && Boolean(CORP_SERIES_DETAIL[r.id]);
    const link = !total && (doEmitenta || doSerii);
    const otworz = () => (doSerii ? onOpenSeries(r.id) : onOpenIssuer(r.id));
    return (
    <div
      className={`corpRow ${total ? 'corpRow--total' : ''} ${link ? 'corpRow--link' : ''}`}
      key={r.id}
      role={link ? 'link' : undefined}
      tabIndex={link ? 0 : undefined}
      onClick={link ? otworz : undefined}
      onKeyDown={link ? (ev) => ev.key === 'Enter' && otworz() : undefined}
    >
      <span className="corpRow__issuer">
        {r.title}
        {lean ? (
          <span className="corpRow__expand">{r.count}</span>
        ) : (
          r.sub && <span className="corpRow__expand">{r.sub}</span>
        )}
      </span>
      {!lean && <span className="corpRow__cell">{r.count}</span>}
      <span className="corpRow__cell corpRow__cell--num">{procent(r.rate)}</span>
      {!lean && <span className="corpRow__cell corpRow__cell--num">{r.maturity}</span>}
      {/* Nr 12: nominal obok wartosci biezacej — bez przelaczania kolumny. */}
      {lean && (
        <span className="corpRow__cell corpRow__cell--num">
          {r.curValue ? `≈ ${kwota(r.nominal, currency)}` : kwota(r.nominal, currency)}
        </span>
      )}
      <span className="corpRow__cell corpRow__cell--num">
        {r.curValue ? `≈ ${kwota(r[metric], currency)}` : kwota(r[metric], currency)}
        {r.curValue && <span className="corpRow__sub">{r.curValue}</span>}
      </span>
      <span className="corpRow__share">
        <span className="corpRow__shareValue">
          {suma ? procent((r[metric] / suma) * 100) : '—'}
        </span>
        {!total && !lean && (
          <span className="corpShare">
            <span
              className="corpShare__fill"
              style={{ width: `${suma ? (r[metric] / suma) * 100 : 0}%` }}
            />
          </span>
        )}
      </span>
    </div>
    );
  };

  const naglowek = (
    key: string,
    label: string,
    opts: { num?: boolean; sort?: boolean; menu?: boolean } = {}
  ) => {
    const aktywna = sort.col === key;
    return (
      <span
        key={key}
        className={`corpRow__cell ${key === 'name' ? 'corpRow__issuer' : ''} ${
          opts.num ? 'corpRow__cell--num' : ''
        } ${aktywna && opts.sort ? 'is-active' : ''}`}
      >
        {opts.sort ? (
          <button type="button" className="corpSortBtn" onClick={() => sortuj(key)}>
            {label}
            {aktywna ? (
              sort.dir === -1 ? (
                <ChevronDown size={14} className="corpRow__sort is-on" />
              ) : (
                <ChevronUp size={14} className="corpRow__sort is-on" />
              )
            ) : (
              <SortNone size={14} className="corpRow__sort" />
            )}
          </button>
        ) : (
          label
        )}
        {opts.menu && (
          <span className="corpMenu">
            <button
              type="button"
              className="corpMenu__btn"
              aria-label="Dodatkowe akcje kolumny"
              aria-expanded={menu}
              onClick={() => setMenu((m) => !m)}
            >
              <MoreHorizontal size={16} className="corpRow__menu" />
            </button>
            {menu && (
              <div className="corpMenu__panel">
                {(['value', 'nominal'] as const).map((m) => (
                  <button
                    type="button"
                    key={m}
                    className={`corpMenu__item ${metric === m ? 'is-on' : ''}`}
                    onClick={() => {
                      setMetric(m);
                      setMenu(false);
                    }}
                  >
                    {m === 'value' ? 'Pokaż wartość bieżącą' : 'Pokaż wartość nominalną'}
                    {metric === m && <Check size={14} />}
                  </button>
                ))}
              </div>
            )}
          </span>
        )}
      </span>
    );
  };

  /* Nr 12: tabela serii w bialej karcie, jak „Serie w portfelu” u emitenta —
     tytul w karcie, seria nad emitentem i liczba sztuk, kwota na koncu. */
  if (leanVariant || seriesOnly) {
    const dane = new Map(serieW(currency).map((x) => [x.id, x]));
    const lista = [...rows].sort((a, b) => b.value - a.value);
    const tabela = (
        <div className="seriesTable">
          <div className="seriesRow seriesRow--head">
            {['Seria', biezace ? 'Rentowność' : 'Oprocentowanie', 'Wykup', biezace ? 'Wartość bieżąca' : nominalne ? 'Wartość nominalna' : 'Wartość'].map((c, k) => (
              <span key={c} className={`table__th ${k > 0 ? 'is-right' : ''}`}>
                {c}
              </span>
            ))}
            <span />
          </div>
          {(seriesOnly && !rozwin ? lista.slice(0, ZWIN) : lista).map((r) => {
            const d = dane.get(r.id);
            const link = Boolean(CORP_SERIES_DETAIL[r.id]);
            return (
              <button
                type="button"
                className={`seriesRow ${link ? '' : 'is-static'}`}
                key={r.id}
                onClick={link ? () => onOpenSeries(r.id) : undefined}
              >
                <span className="seriesRow__titleBlock">
                  {/* Emitent i seria na gorze, kod gieldowy pod spodem. */}
                  <span className="seriesRow__name">{d ? (seriesOnly ? d.issuer : `${d.issuer} · ${d.name}`) : r.title}</span>
                  <span className="seriesRow__sub">
                    {d ? d.ticker : r.sub} · {r.count} szt.{d ? ` · ${d.cur}` : ''}
                  </span>
                </span>
                <span className="seriesRow__cell">
                  {biezace ? (d ? procent(d.rate) : '') : <>{d?.base ? `${d.base} · ` : ''}{d ? procent(d.coupon) : ''}</>}
                </span>
                <span className="seriesRow__cell">{r.maturity}</span>
                <span className="seriesRow__value">
                  {(() => {
                    const v = nominalne && d ? w(d, 'nominal', currency) : r.value;
                    return r.curValue ? `≈ ${kwota(v, currency)}` : kwota(v, currency);
                  })()}
                </span>
                <span className="seriesRow__chev" aria-hidden="true">
                  {link ? '›' : ''}
                </span>
              </button>
            );
          })}
          {seriesOnly && lista.length > ZWIN && (
            <LoadMore remaining={lista.length - ZWIN} expanded={rozwin} onToggle={() => setRozwin((v) => !v)} />
          )}
        </div>
    );
    /* Nr 13: w wierszu sam emitent (nazwa serii jest w pelnej tabeli), pod nim
       kod i sztuki; w skorupie i z przyciskami nad sekcja. */
    if (seriesOnly) {
      const wszystkie = serieW(currency);
      const sumaW = (l: typeof wszystkie, pole: 'value' | 'nominal' = 'value') =>
        l.reduce((a, x) => a + w(x, pole, currency), 0);
      const kupon = (l: typeof wszystkie) => {
        const v = sumaW(l);
        return v ? l.reduce((a, x) => a + (biezace ? x.rate : x.coupon) * w(x, 'value', currency), 0) / v : 0;
      };
      return (
        <section className="corpSection">
          <CorpFullTableV10
            open={full}
            currency={currency}
            onClose={() => setFull(false)}
            onOpenIssuer={onOpenIssuer}
            onOpenSeries={onOpenSeries}
            flat
            scope={scope}
          />
          <div className="corpSection__head">
            <div className="corpSection__text">
              <h2 className="sectionTitle">Struktura portfela</h2>
            </div>
            <div className="corpSection__actions">
              <Pills items={['Nominał', 'Wartość']} value={wycena} onChange={setWycena} />
              <button type="button" className="btn" onClick={() => setFull(true)}>
                <Maximize2 size={14} />
                Pełna tabela
              </button>
            </div>
          </div>
          <div className="corpCard corpShell strV13">
            <div className="corpShell__inner">{tabela}</div>
            <div className="corpShell__foot">
              <div className="corpShell__row strV13__foot">
                <span className="corpNote">{odmiana(lista.length, ['seria', 'serie', 'serii'])}</span>
                <span className="corpNote strV13__sum">
                  Średnio <strong>{procent(kupon(wszystkie))}</strong>
                </span>
                <span className="corpNote strV13__sum strV13__sum--value">
                  Suma <strong>{kwota(sumaW(wszystkie, biezace ? 'value' : 'nominal'), currency)}</strong>
                </span>
              </div>
            </div>
          </div>
        </section>
      );
    }
    return (
      <section className="panel strV12">
        <CorpFullTableV10
          open={full}
          currency={currency}
          onClose={() => setFull(false)}
          onOpenIssuer={onOpenIssuer}
          onOpenSeries={onOpenSeries}
          flat
          scope={scope}
        />
        <div className="panel__head">
          <h2 className="sectionTitle">Struktura portfela</h2>
          <div className="panel__actions">
            <span className="panel__meta">{odmiana(lista.length, ['seria', 'serie', 'serii'])}</span>
            <button type="button" className="btn strV12__full" onClick={() => setFull(true)}>
              <Maximize2 size={14} />
              Pełna tabela
            </button>
          </div>
        </div>
        {tabela}
      </section>
    );
  }

  return (
    <section className="corpSection">
      <div className="corpSection__head">
        <div className="corpSection__text">
          <h2 className="sectionTitle">Struktura portfela</h2>
        </div>
        <div className="corpSection__actions">
          {!leanVariant && !seriesOnly && (
            <Pills items={['Emitenci', 'Serie']} value={grouping} onChange={setGrouping} />
          )}
          {/* Jedyna grafitowa akcja ekranu obligacji — jak „Wpłać” na Portfelu. */}
          <button type="button" className="btn btn--primary corpBuy">
            <Plus size={16} />
            Kup obligacje
          </button>
          <button type="button" className="btn" onClick={() => setFull(true)}>
            <Maximize2 size={14} />
            Pełna tabela
          </button>
        </div>
      </div>
      <CorpFullTableV10
        open={full}
        currency={currency}
        onClose={() => setFull(false)}
        onOpenIssuer={onOpenIssuer}
        onOpenSeries={onOpenSeries}
      />
      {/* Tabela w wrapperze — biala karta z wierszami siedzi w szarej
          skorupie, a podsumowanie schodzi pod nia na szare tlo. */}
      <div className={`corpCard ${p.pusto ? '' : 'corpShell'}`}>
        {p.pusto ? (
          <p className="corpEmpty">
            Nie masz obligacji korporacyjnych rozliczanych w {jednostka(currency)}.
          </p>
        ) : (
          <>
            <div className="corpShell__inner">
              <div className={`corpTable ${lean ? 'corpTable--lean' : ''}`}>
                <div className="corpRow corpRow--head">
                  {naglowek('name', grouping === 'Serie' ? 'Seria' : 'Emitent', { sort: true })}
                  {!lean && naglowek('count', grouping === 'Serie' ? 'Sztuk' : 'Serie', { sort: true })}
                  {naglowek('rate', grouping === 'Serie' ? 'Rentowność' : 'Śr. rentowność', {
                    num: true,
                    sort: true,
                  })}
                  {!lean &&
                    naglowek('maturity', grouping === 'Serie' ? 'Wykup' : 'Najbliższy wykup', {
                      num: true,
                      sort: true,
                    })}
                  {lean && naglowek('nominal', 'Wartość nominalna', { num: true, sort: true })}
                  {naglowek('value', lean ? 'Wartość bieżąca' : etykietaWartosci, {
                    num: true,
                    sort: true,
                    menu: !lean,
                  })}
                  {naglowek('share', 'Udział', { num: true, sort: true })}
                </div>

                {widoczne.map((r) => komorki(r))}
              </div>
            </div>

            <div className="corpShell__foot">
              <div className={`corpTable ${lean ? 'corpTable--lean' : ''}`}>
                {komorki(
                  {
                    id: 'razem',
                    title: `Razem · ${p.emitenci} ${p.emitenci === 1 ? 'emitent' : 'emitentów'}`,
                    sub: grouping === 'Serie' ? `${p.serie} serii` : undefined,
                    count: grouping === 'Serie' ? String(p.sztuk) : `${p.serie} serii`,
                    countNum: p.serie,
                    rate: p.rate,
                    maturity: p.najblizszyWykup,
                    value: p.value,
                    nominal: p.nominal,
                  },
                  true
                )}
              </div>
            </div>
          </>
        )}
      </div>
    </section>
  );
}

/* ----------------------------- wykresy ----------------------------- */

/* Dymek siedzi w kontenerze wykresu i jezdzi za aktywnym slupkiem, zamiast
   podazac za kursorem: przy waskich slupkach trzesie sie duzo mniej, a
   czytelnik i tak patrzy na slupek, nie na kursor. */
export function Tooltip({ at, children }: { at: number; children: ReactNode }) {
  return (
    <div
      /* Przy krawedzi wykresu dymek nie centruje sie na slupku, tylko
         przykleja do tej krawedzi — inaczej wychodzil poza karte. */
      className={`chartTip ${at > 80 ? 'chartTip--end' : at < 20 ? 'chartTip--start' : ''}`}
      style={{ left: `${at}%` }}
      role="status"
    >
      {children}
    </div>
  );
}

export function InterestChart({
  bars,
  pick,
  onPick,
}: {
  bars: NonNullable<Widget['bars']>;
  /** Telefon: wybrany slupek (wartosc pokazuje karta, nie dymek) */
  pick?: number | null;
  onPick?: (i: number | null) => void;
}) {
  const [hot, setHot] = useState<number | null>(null);
  const max = Math.max(...bars.map((b) => b.value));
  const wybor = Boolean(onPick);
  const aktywny = wybor ? (pick ?? null) : hot;

  return (
    <div className={`corpSpark ${wybor && aktywny !== null ? 'has-pick' : ''}`} onMouseLeave={() => setHot(null)}>
      {!wybor && hot !== null && (
        <Tooltip at={((hot + 0.5) / bars.length) * 100}>
          <span className="chartTip__title">{bars[hot].label}</span>
          <span className="chartTip__row">
            Wypłacone odsetki<strong>{bars[hot].text}</strong>
          </span>
        </Tooltip>
      )}
      <div className="corpSpark__bars">
        {bars.map((b, i) => (
          <button
            type="button"
            key={b.label}
            className={`corpSpark__slot ${aktywny === i ? 'is-hot' : ''}`}
            onMouseEnter={wybor ? undefined : () => setHot(i)}
            onFocus={wybor ? undefined : () => setHot(i)}
            onBlur={wybor ? undefined : () => setHot(null)}
            onClick={wybor ? () => onPick?.(pick === i ? null : i) : undefined}
            aria-pressed={wybor ? aktywny === i : undefined}
            aria-label={`${b.label}: ${b.text}`}
          >
            <span
              className="corpSpark__bar"
              style={{ height: `${Math.max(8, (b.value / max) * 100)}%` }}
            />
          </button>
        ))}
      </div>
      <div className="corpSpark__axis">
        <span>{bars[0].label}</span>
        <span>{bars[bars.length - 1].label}</span>
      </div>
    </div>
  );
}

const zl = (v: number) =>
  `${v.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ')},00 PLN`;

/* Legenda wykresu przeplywow — te same kolory co slupki */
export function FlowsLegend() {
  return (
    <div className="corpLegend">
      <span className="corpLegend__item">
        <span className="corpLegend__dot" style={{ background: SEG }} />
        Wartość nominalna
      </span>
      <span className="corpLegend__item">
        <span className="corpLegend__dot" style={{ background: SEG_SOFT }} />
        Odsetki
      </span>
    </div>
  );
}

export function FlowsChart() {
  const [hot, setHot] = useState<number | null>(null);
  /* Telefon: zamiast dymka wiersz nad wykresem z wybranym miesiacem; na start
     najblizszy miesiac z wykupem. Dotkniecie slupka zmienia wybor. */
  const tel = useTelefon();
  const [pick, setPick] = useState(() => Math.max(0, CORP_FLOWS.findIndex((m) => m.nominal > 0)));
  const p = CORP_FLOWS[pick];

  if (tel)
    return (
      <>
        <div className="flowPick" aria-live="polite">
          <span className="flowPick__title">{p.full}</span>
          <span className="flowPick__rows">
            {p.nominal > 0 && (
              <span className="flowPick__row">
                <span className="chartTip__dot" style={{ background: SEG }} />
                Wartość nominalna<strong>{zl(p.nominal)}</strong>
              </span>
            )}
            <span className="flowPick__row">
              <span className="chartTip__dot" style={{ background: SEG_SOFT }} />
              Odsetki<strong>{zl(p.interest)}</strong>
            </span>
          </span>
          {p.note && <span className="flowPick__note">{p.note}</span>}
        </div>
        <div className="corpFlows has-pick">
          {CORP_FLOWS.map((m, i) => (
            <button
              type="button"
              className={`corpFlow ${pick === i ? 'is-hot' : ''}`}
              key={m.label}
              onClick={() => setPick(i)}
              aria-pressed={pick === i}
              aria-label={`${m.full}: nominał ${zl(m.nominal)}, odsetki ${zl(m.interest)}`}
            >
              <span className="corpFlow__stack">
                {m.nominal > 0 && (
                  <span
                    className="corpFlow__bar corpFlow__bar--strong"
                    style={{ height: `calc((100% - 76px) * ${m.nominal / OS_MAX})` }}
                  />
                )}
                <span
                  className="corpFlow__bar corpFlow__bar--soft"
                  style={{ height: `${Math.max(MIN_ODS, (m.interest / ODS_MAX) * 72)}px` }}
                />
              </span>
              <span className="corpFlow__label">{m.label}</span>
            </button>
          ))}
        </div>
      </>
    );

  return (
    <div className="corpFlows" onMouseLeave={() => setHot(null)}>
      {hot !== null && (
        <Tooltip at={((hot + 0.5) / CORP_FLOWS.length) * 100}>
          <span className="chartTip__title">{CORP_FLOWS[hot].full}</span>
          {CORP_FLOWS[hot].nominal > 0 && (
            <span className="chartTip__row">
              <span className="chartTip__dot" style={{ background: SEG }} />
              Wartość nominalna<strong>{zl(CORP_FLOWS[hot].nominal)}</strong>
            </span>
          )}
          <span className="chartTip__row">
            <span className="chartTip__dot" style={{ background: SEG_SOFT }} />
            Odsetki<strong>{zl(CORP_FLOWS[hot].interest)}</strong>
          </span>
          {CORP_FLOWS[hot].note && (
            <span className="chartTip__note">{CORP_FLOWS[hot].note}</span>
          )}
        </Tooltip>
      )}

      {CORP_FLOWS.map((m, i) => (
        <button
          type="button"
          className={`corpFlow ${hot === i ? 'is-hot' : ''}`}
          key={m.label}
          onMouseEnter={() => setHot(i)}
          onFocus={() => setHot(i)}
          onBlur={() => setHot(null)}
          aria-label={`${m.full}: nominał ${zl(m.nominal)}, odsetki ${zl(m.interest)}`}
        >
          {/* Wykup i odsetki w jednym slupku, 4 px przerwy. Odsetki maja wlasna
              skale (do 72 px) — na skali wykupow bylyby plaska kreska; wykup
              wypelnia reszte wysokosci. */}
          <span className="corpFlow__stack">
            {m.nominal > 0 && (
              <span
                className="corpFlow__bar corpFlow__bar--strong"
                style={{ height: `calc((100% - 76px) * ${m.nominal / OS_MAX})` }}
              />
            )}
            <span
              className="corpFlow__bar corpFlow__bar--soft"
              style={{ height: `${Math.max(MIN_ODS, (m.interest / ODS_MAX) * 72)}px` }}
            />
          </span>
          <span className="corpFlow__label">{m.label}</span>
        </button>
      ))}
    </div>
  );
}

/* ----------------------------- analiza portfela ----------------------------- */

/* Jeden okres dla wszystkich kafelkow analizy — przelacznik nad sekcja,
   jak przy wyniku na Portfelu. */
const OKRESY: Record<string, string> = {
  '12M': 'XI 2025 – X 2026',
  '24M': 'XI 2024 – X 2026',
  'Od początku': 'III 2022 – X 2026',
};

function Widgets() {
  const [okres, setOkres] = useState('12M');
  const [zakres, setZakres] = useState('Wszystkie pozycje');
  /* Okres podmienia wszystkie kafelki (12M miesiecznie, 24M kwartalnie, od poczatku rocznie).
     Bez pozycji zamknietych odsetki traca czesc z wykupionych serii (12M: 48 220 − 12 480);
     reszta kafelkow liczy juz tylko posiadane. */
  const widgety = CORP_WIDGETS_OKRES[okres].map((w) => {
    if (w.id !== 'odsetki' || zakres !== 'Aktualnie posiadane') return w;
    const ods = (t: string) => Number(t.replace(/[^\d,]/g, '').replace(',', '.'));
    const bez = ods(w.value) - ods(w.sub);
    return { ...w, value: zl(bez), sub: 'bez pozycji zamkniętych' };
  });
  /* Telefon: dotkniety slupek odsetek podmienia kwote i podpis w karcie. */
  const tel = useTelefon();
  const [pick, setPick] = useState<number | null>(null);
  useEffect(() => setPick(null), [okres, zakres, tel]);
  return (
    <section className="corpSection corpAnalysis">
      <div className="corpSection__head">
        <div className="result__titleRow">
          <h2 className="sectionTitle">Analiza portfela</h2>
          <span className="result__period">{OKRESY[okres]}</span>
        </div>
        <div className="corpSection__actions">
          <DropdownV10
            label="Zakres pozycji"
            options={['Wszystkie pozycje', 'Aktualnie posiadane']}
            value={zakres}
            onChange={setZakres}
          />
          <Pills items={Object.keys(OKRESY)} value={okres} onChange={setOkres} />
        </div>
      </div>
      <div className="corpWidgets">
        {widgety.map((w) => (
          <article
            className={`corpWidget ${!w.bars && !w.parts ? 'corpWidget--plain' : ''}`}
            key={w.id}
          >
            <h3 className="corpWidget__title">{w.title}</h3>
            <div className="corpWidget__value">
              <TrendValue value={tel && w.bars && pick !== null ? w.bars[pick].text : w.value} on={Boolean(w.trend)} roll />
            </div>
            <span className="corpWidget__sub">{tel && w.bars && pick !== null ? w.bars[pick].label : w.sub}</span>

            {w.bars && (tel ? <InterestChart bars={w.bars} pick={pick} onPick={setPick} /> : <InterestChart bars={w.bars} />)}

            {w.parts && (
              <>
                <div className="divider" />
                <div className="corpWidget__parts">
                  {w.parts.map((p) => (
                    <div className="corpPart" key={p.label}>
                      <span className="corpPart__label">{p.label}</span>
                      <span className={`corpPart__value ${p.negative ? 'is-negative' : ''}`}>
                        <RollText text={p.value} />
                      </span>
                    </div>
                  ))}
                </div>
              </>
            )}
          </article>
        ))}
      </div>
    </section>
  );
}

/* --------------------------- zapadalnosc i odsetki --------------------------- */

function Flows() {
  return (
    <section className="corpSection corpFlowsSec">
      <div className="corpSection__head">
        <div className="corpSection__text">
          <h2 className="sectionTitle">Zapadalność i odsetki</h2>
        </div>
        <div className="corpSection__actions">
          <Select label={CORP_FLOWS_FILTERS[0]} />
          <DateRangeV10 today={new Date(2026, 10, 20)} />
        </div>
      </div>
      <div className="corpCard">

        <FlowsLegend />

        <FlowsChart />
      </div>
    </section>
  );
}

/* ----------------------------- zamkniete pozycje ----------------------------- */

function Closed() {
  /* Okres zamkniecia: od poczatku albo rok zamkniecia pozycji. */
  const [okres, setOkres] = useState('Od początku');
  const lata = ['Od początku', ...Array.from(new Set(CORP_CLOSED.map((r) => r.period.slice(-4)))).sort().reverse()];
  const rows = CORP_CLOSED.filter((r) => okres === 'Od początku' || r.period.endsWith(okres));
  return (
    <section className="corpSection" id="corpClosed">
      <div className="corpSection__head">
        <div className="corpSection__text">
          <h2 className="sectionTitle">Zamknięte pozycje</h2>
        </div>
        <DropdownV10 label="Okres zamknięcia" options={lata} value={okres} onChange={setOkres} />
      </div>
      <div className="corpCard corpShell">
        <div className="corpShell__inner">
        <div className="closedTable">
          <div className="closedRow closedRow--head">
            <span>Emitent i seria</span>
            <span>Okres inwestycji</span>
            <span>Oprocentowanie</span>
            <span className="is-num">Zainwestowano</span>
            <span className="is-num">Otrzymano</span>
            <span className="is-num">Wynik</span>
            <span className="is-num">Stopa zwrotu</span>
          </div>
          {rows.map((r) => (
            <div className="closedRow" key={r.id}>
              <span className="closedRow__name">
                {r.name}
                <span className="closedRow__sub">{r.sub}</span>
              </span>
              <span className="closedRow__name">
                {r.period}
                <span className="closedRow__sub">{r.periodSub}</span>
              </span>
              <span className="closedRow__rate">{r.rate}</span>
              <span className="is-num">{r.invested}</span>
              <span className="is-num">{r.received}</span>
              <span className="is-num is-positive">{r.result}</span>
              <span className="is-num">{r.irr}</span>
            </div>
          ))}
        </div>
        </div>
        <div className="corpShell__foot">
        <div className="closedTable">
          <div className="closedRow closedRow--total">
            <span className="closedRow__name">
              {CORP_CLOSED_TOTAL.name}
              <span className="closedRow__sub">{CORP_CLOSED_TOTAL.sub}</span>
            </span>
            <span />
            <span />
            <span className="is-num">{CORP_CLOSED_TOTAL.invested}</span>
            <span className="is-num">{CORP_CLOSED_TOTAL.received}</span>
            <span className="is-num is-positive">{CORP_CLOSED_TOTAL.result}</span>
            <span className="is-num">{CORP_CLOSED_TOTAL.irr}</span>
          </div>
        </div>
        </div>
      </div>
    </section>
  );
}

/* --------------------------------- operacje --------------------------------- */

function Ops() {
  const openOps = useOpsNav();
  return (
    <section className="corpSection corpOpsSec">
      <div className="corpSection__head">
        <div className="corpSection__text">
          <h2 className="sectionTitle">Operacje</h2>
        </div>
        <div className="corpSection__actions">
          {CORP_OPS_FILTERS.map((f) => (
            <Select key={f} label={f} />
          ))}
          <button type="button" className="btn">
            <Download size={14} />
            Eksport XLS
          </button>
        </div>
      </div>
      <div className="corpCard corpShell">
        <div className="corpShell__inner">
        <div className="opsTable">
          <div className="opsRow opsRow--head">
            <span>Data</span>
            <span>Typ operacji</span>
            <span>Instrument</span>
            <span className="is-num">Kwota</span>
            <span className="is-num">Status</span>
          </div>
          {CORP_OPS.slice(0, 5).map((o) => (
            <div className="opsRow" key={o.id}>
              <span>{o.date}</span>
              <OpType type={o.type} negative={o.negative} />
              <span className="opsRow__name">
                {o.instrument}
                <span className="opsRow__sub">{o.account}</span>
              </span>
              <span className={`is-num ${o.negative ? '' : 'is-positive'}`}>{o.amount}</span>
              <span className="is-num opsRow__status">
                <OpStatus status={o.status} />
              </span>
            </div>
          ))}
        </div>
        </div>
        <div className="corpShell__foot">
          <div className="corpSection__foot corpShell__row">
            <span className="corpNote">{CORP_OPS_FOOT}</span>
            <span className="corpLink" role="link" tabIndex={0} onClick={() => openOps?.([])}>
              Zobacz wszystkie w Operacjach
              <ChevronRight size={14} />
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ---------------------------------- ekran ---------------------------------- */

/* ------------------------------ pusta waluta ------------------------------ */

const SYMBOL: Record<string, string> = { PLN: 'zł', EUR: '€', USD: '$' };

/* Zamiast zer w metrykach i cudzych danych w analizie — jeden blok z tym,
   co klient faktycznie ma w innych walutach, i droga do zakupu. */
export function EmptyCurrency({
  currency,
  onCurrencyChange,
}: {
  currency: Currency;
  onCurrencyChange: (c: Currency) => void;
}) {
  const inne = CURRENCIES.filter((c) => c !== 'Łącznie' && c !== currency)
    .map((c) => ({ c: c as Currency, p: podsumowanie(c as Currency) }))
    .filter((x) => !x.p.pusto);
  return (
    <section className="corpEmptyState">
      <div className="corpEmptyState__mark" aria-hidden="true">
        <span>{SYMBOL[jednostka(currency)] ?? jednostka(currency)}</span>
      </div>
      <h2 className="corpEmptyState__title">Brak obligacji w {jednostka(currency)}</h2>
      <p className="corpEmptyState__text">
        Nie masz obligacji korporacyjnych rozliczanych w {jednostka(currency)}. Po pierwszym
        zakupie pojawią się tu pozycje, wynik i kalendarz wypłat.
      </p>
      <div className="corpEmptyState__actions">
        <button type="button" className="btn btn--primary corpBuy">
          <Plus size={16} />
          Kup obligacje w {jednostka(currency)}
        </button>
        <button type="button" className="btn" onClick={() => onCurrencyChange('Łącznie')}>
          Pokaż wszystkie waluty
        </button>
      </div>
      {inne.length > 0 && (
        <div className="corpEmptyState__other">
          <span className="corpEmptyState__otherLabel">Twoje obligacje w innych walutach</span>
          <div className="corpEmptyState__list">
            {inne.map(({ c, p }) => (
              <button
                type="button"
                className="corpEmptyState__cur"
                key={c}
                onClick={() => onCurrencyChange(c)}
              >
                <span className="corpEmptyState__curCode">{c}</span>
                <span className="corpEmptyState__curValue">{kwota(p.value, c)}</span>
                <span className="corpEmptyState__curSub">
                  {odmiana(p.emitenci, ['emitent', 'emitentów', 'emitentów'])} ·{' '}
                  {odmiana(p.serie, ['seria', 'serie', 'serii'])}
                </span>
                <ChevronRight size={16} className="corpEmptyState__curChev" />
              </button>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}

export function CorpBondsV10({
  currency,
  onCurrencyChange,
  onBack,
  onOpenIssuer,
  onOpenSeries,
  variant,
  client,
  onOpenClass,
}: {
  /** przejscie na ekran innej klasy (np. Obligacje skarbowe) z przelacznika przy tytule */
  onOpenClass?: (id: string) => void;
  currency: Currency;
  onCurrencyChange: (c: Currency) => void;
  onBack: () => void;
  onOpenIssuer: (issuer: string) => void;
  onOpenSeries: (id: string) => void;
  /** nr 11/12 — kopie nr 10 z roznicami */
  variant?: string;
  /** klient z przelacznika — „pk” ma obligacje od 20 emitentow */
  client?: string;
}) {
  ustawSerie(client === 'pk' ? CORP_SERIES_MANY : client === 'ak' ? CORP_SERIES_ONE : CORP_SERIES);
  /* Katarzyna ma tylko rachunek Główny. */
  const opcjeKont = client === 'ak' ? [{ ...ACCOUNT_OPTIONS[0], meta: '1 seria' }] : ACCOUNT_OPTIONS;
  const [konta, setKonta] = useState<string[]>(opcjeKont.map((k) => k.id));
  const p = podsumowanie(currency);
  const [calosc, dec] = kwota(p.value, currency).split(',');
  /* Udzial z wykresu portfela (V10_ALLOCATION), zeby dwie liczby sie zgadzaly. */
  const udzial = V10_ALLOCATION.find((a) => a.id === 'corp')?.share ?? 0;
  /* Ten sam pasek przy przewijaniu co na Portfelu — rachunki i waluty
     przyklejaja sie w nim po prawej. */
  const v12 = variant === '12' || variant === '13';
  const { holderRef, bar } = useScreenBarV10(
    true,
    <ClassSwitch onBack={onBack} compact onOpenClass={onOpenClass} />,
    [currency, konta.length],
  );
  const udzialTekst =
    currency === 'Łącznie'
      ? `${(client === 'ak' ? (612400 / 661174) * 100 : udzial).toFixed(1).replace('.', ',')}% wartości całego portfela`
      : `wszystkie pozycje w ${jednostka(currency)}`;
  return (
    <div className="screenOuter corpScreen">
      {bar}
      <div className="screen">
        <div className="content content--airy">
          <nav className="crumbs" aria-label="Ścieżka nawigacji">
            <button type="button" className="crumbs__link" onClick={onBack}>
              Portfel
            </button>
            <ChevronRight size={13} className="crumbs__sep" />
            <button type="button" className="crumbs__link" onClick={onBack}>
              Aktywa
            </button>
            <ChevronRight size={13} className="crumbs__sep" />
            <span className="crumbs__current">{CORP_HEAD.title}</span>
          </nav>

          {/* Naglowek jak na Portfelu: tytul (z przelacznikiem klasy), pod nim
              kwota z wynikiem i udzialem. Karta ponizej trzyma juz tylko metryki. */}
          <div className={`corpHead ${v12 ? 'corpHead--center' : ''}`}>
            {v12 ? (
              /* Nr 12: sam tytul z przelacznikiem klasy — kwota i sklad
                 sa w karcie podsumowania. */
              <div className="corpHead__text">
                <ClassSwitch onBack={onBack} onOpenClass={onOpenClass} />
              </div>
            ) : (
            <div className="corpHead__text">
              <ClassSwitch onBack={onBack} onOpenClass={onOpenClass} />
              <div className="corpHead__amountRow">
                <Amount int={calosc} dec={`,${dec}`} />
                {!p.pusto && <span className="resultCard__rate">+8%</span>}
              </div>
              <p className="corpHead__sub">
                {currency === 'Łącznie'
                  ? `${udzial.toFixed(1).replace('.', ',')}% wartości całego portfela`
                  : `wszystkie pozycje w ${jednostka(currency)}`}
                {' · '}stan na {CORP_HEAD.asOf}
              </p>
            </div>
            )}
            <div className="corpHead__dock" ref={holderRef}>
              <div className="corpHead__scope">
                <AccountFilterV10 options={opcjeKont} value={konta} onChange={setKonta} />
                <Pills
                  items={CURRENCIES}
                  value={currency}
                  onChange={(v) => onCurrencyChange(v as Currency)}
                />
              </div>
            </div>
          </div>

          {p.pusto ? (
            <EmptyCurrency currency={currency} onCurrencyChange={onCurrencyChange} />
          ) : (
            <>
              {v12 ? (
                <>
                  <SummaryCard currency={currency} calosc={calosc} dec={dec} udzial={udzialTekst} rachunki={opcjeKont.length} />
                  {/* Pierscien (IssuerDonutV10) schowany — wrocila mozaika. */}
                  <IssuerMosaicV10 currency={currency} onOpenIssuer={onOpenIssuer} />
                </>
              ) : (
                <Summary currency={currency} />
              )}
              <Structure currency={currency} onOpenIssuer={onOpenIssuer} onOpenSeries={onOpenSeries} lean={variant === '12'}
                seriesOnly={variant === '13'}
                scope={
                  <>
                    <AccountFilterV10 options={opcjeKont} value={konta} onChange={setKonta} />
                    <Pills items={CURRENCIES} value={currency} onChange={(v) => onCurrencyChange(v as Currency)} />
                  </>
                }
              />
              <Widgets />
              <Flows />
              <Closed />
              <Ops />
            </>
          )}
        </div>
      </div>
    </div>
  );
}
