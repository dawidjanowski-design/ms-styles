/* Fundusze Inwestycyjne Zamkniete (nr 13) — ekran klasy wg wzorca Obligacji
   korporacyjnych (wireframe B07 w Figmie). Zamiast serii: fundusze i certyfikaty,
   zamiast zapadalnosci: okna wykupu, zamiast odsetek: dochody wyplacane przez fundusze. */

import { createContext, useContext, useMemo, useState, type ReactNode } from 'react';
import { Check, ChevronRight, Download, Maximize2 } from '../icons/Feather';
import { Amount } from './ui';
import { Breadcrumbs } from './Breadcrumbs';
import { AccountFilterV10, type AccountOption } from './AccountFilterV10';
import { DropdownV10 } from './DropdownV10';
import { useScreenBarV10 } from './ScreenBarV10';
import { ClassSwitch } from './CorpBondsV10';
import { FundAnalysisV10, type FundPeriod, type FundZakres } from './FundAnalysisV10';
import { OpStatus, OpType } from './OpsBitsV10';
import { useOpsNav } from './opsNav';
import { Modal } from './Modal';
import { PickSelect } from './ChoiceV10';
import { FizFullTableV10 } from './FundsFullTableV10';
import { AmountInput } from './Inputs';
import { parseZl } from './kwota';
import { zl } from './kwota';
import { FIZ_CLOSED, FIZ_FUNDS, FIZ_EARLIER, FIZ_GAIN_12M, FIZ_INCOME_12M, FIZ_IRR, FIZ_IRR_HELD, FIZ_IRR_KROTKIE, FIZ_REALIZED, FIZ_KONTA, FIZ_OPS, FIZ_RESULT, FIZ_SUMMARY, fizSerie, fizValue, type FizFund } from '../data/fizV10';
import { GroupTableV10 } from './GroupTableV10';

const TITLE = 'Fundusze Inwestycyjne Zamknięte';
const pln = (v: number) => `${zl(v)} PLN`;
const plnZnak = (v: number) => `${v > 0 ? '+' : v < 0 ? '−' : ''}${zl(Math.abs(v))} PLN`;
const NA_START = 5;
const klucz = (d: string) => d.split('.').reverse().join('');
const funduszeOdm = (n: number) => `${n} ${n === 1 ? 'fundusz' : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 10 || n % 100 >= 20) ? 'fundusze' : 'funduszy'}`;

const wartosc = FIZ_FUNDS.reduce((a, f) => a + fizValue(f), 0);
const koszt = FIZ_FUNDS.reduce((a, f) => a + f.cost, 0);
const certyfikaty = FIZ_FUNDS.reduce((a, f) => a + f.count, 0);
/* Zlozone zadania wykupu (id funduszu -> liczba certyfikatow) — wspolne dla kart ekranu. */
type Zadania = { zlozone: Record<string, number>; otworz: (id?: string) => void };
const ZadaniaCtx = createContext<Zadania>({ zlozone: {}, otworz: () => {} });
const DZIS = '20261120';
const otwarteOkno = (f: FizFund) => klucz(f.window) === klucz(najblizsze.window) && klucz(f.windowRequest) >= DZIS;

const najblizsze = [...FIZ_FUNDS].sort((a, b) => klucz(a.window).localeCompare(klucz(b.window)))[0];

/* Analiza: miesiace od zakupu (III 2024); okres to ostatnie N miesiecy. Wynik = zmiana
   wyceny + dochody + zrealizowany przy wykupach (Rockbridge, 11.2026 — w kazdym okresie). */
const MIESIACE = [
  ...FIZ_EARLIER,
  ...FIZ_INCOME_12M.map((m, i) => ({ label: m.label, gain: FIZ_GAIN_12M[i], income: m.value })),
];
function okresFiz(range: string, n: number, irr: string, posiadane = false): FundPeriod {
  const mies = MIESIACE.slice(-n);
  const zmiana = mies.reduce((a, m) => a + m.gain, 0);
  const doch = mies.reduce((a, m) => a + m.income, 0);
  const zreal = posiadane ? 0 : FIZ_REALIZED;
  return {
    range,
    months: mies.map((m) => m.label),
    series: [
      { name: 'Zmiana wyceny', values: mies.map((m) => m.gain) },
      { name: 'Dochody', values: mies.map((m) => m.income), soft: true },
    ],
    value: plnZnak(zmiana + doch),
    irr,
    result: plnZnak(zmiana + doch + zreal),
    resultSub: posiadane ? 'posiadane certyfikaty, bez wykupionych' : 'fundusze w portfelu i wykupione',
    parts: [
      { label: posiadane ? 'Zmiana wyceny certyfikatów' : 'Bieżący — zmiana wyceny certyfikatów', value: plnZnak(zmiana) },
      { label: posiadane ? 'Dochody wypłacone przez fundusze' : 'Bieżący — dochody wypłacone', value: plnZnak(doch) },
      ...(posiadane ? [] : [{ label: 'Zrealizowany — fundusze wykupione', value: plnZnak(FIZ_REALIZED) }]),
    ],
  };
}
/* Krotkie okresy z ostatnich miesiecy; wykup Rockbridge (XI 2026) wpada w kazdy z nich. */
const YTD_N = FIZ_INCOME_12M.filter((m) => m.label.endsWith('2026')).length;
const krotkie = (posiadane: boolean) => {
  const irr = FIZ_IRR_KROTKIE[posiadane ? 'posiadane' : 'wszystkie'];
  return {
    '1M': okresFiz('XI 2026', 1, irr['1M'], posiadane),
    '3M': okresFiz('IX – XI 2026', 3, irr['3M'], posiadane),
    '6M': okresFiz('VI – XI 2026', 6, irr['6M'], posiadane),
    YTD: okresFiz('I – XI 2026', YTD_N, irr.YTD, posiadane),
  };
};
export const FIZ_ANALIZA: Record<FundZakres, Record<string, FundPeriod>> = {
  'Wszystkie pozycje': {
    ...krotkie(false),
    '12M': okresFiz('XII 2025 – XI 2026', 12, FIZ_RESULT.irr),
    '24M': okresFiz('XII 2024 – XI 2026', 24, FIZ_IRR['24M']),
    'Od początku': okresFiz('III 2024 – XI 2026', MIESIACE.length, FIZ_IRR['Od początku']),
  },
  'Aktualnie posiadane': {
    ...krotkie(true),
    '12M': okresFiz('XII 2025 – XI 2026', 12, FIZ_IRR_HELD['12M'], true),
    '24M': okresFiz('XII 2024 – XI 2026', 24, FIZ_IRR_HELD['24M'], true),
    'Od początku': okresFiz('III 2024 – XI 2026', MIESIACE.length, FIZ_IRR_HELD['Od początku'], true),
  },
};

/* Stopa zwrotu rozdzielona jak na FIO (T. Milkos, 28.12.2026): biezaca na certyfikatach w portfelu
   i historyczna na funduszach wykupionych (Rockbridge FIZ, z pozycji zamknietych), obok lacznej. */
for (const [k, w] of Object.entries(FIZ_ANALIZA['Wszystkie pozycje'])) {
  w.irrParts = [
    { label: 'Bieżąca — certyfikaty w portfelu', value: FIZ_ANALIZA['Aktualnie posiadane'][k].irr },
    { label: 'Historyczna — fundusze wykupione', value: `+${FIZ_CLOSED[0].irr}` },
  ];
}

function Summary() {
  const [calosc, dec] = zl(wartosc).split(',');
  const { zlozone } = useContext(ZadaniaCtx);
  /* Gdy w najblizszym oknie zlozono juz wszystkie zadania, nie zachecamy do zlozenia kolejnego. */
  const wszystkieZlozone = FIZ_FUNDS.filter((f) => f.window === najblizsze.window).every((f) => zlozone[f.id]);
  const stats = [
    { label: 'Wpłacone', value: pln(koszt), sub: 'koszt nabycia certyfikatów' },
    { label: 'Wynik 12M', value: FIZ_RESULT.value, sub: 'wycena, dochody i wykupy' },
    { label: 'Stopa zwrotu 12M (IRR)', value: FIZ_RESULT.irr, sub: 'ostatnie 12 miesięcy' },
    { label: 'Najbliższe okno wykupu', value: najblizsze.window, sub: wszystkieZlozone ? 'żądania wykupu złożone' : `złóż żądanie do ${najblizsze.windowRequest}` },
  ];
  /* Dochody (dywidendy) tylko, gdy klient ma fundusz, ktory je wyplaca: suma 12M i najblizsza wyplata. */
  const dyst = FIZ_FUNDS.filter((f) => f.income12m);
  if (dyst.length > 0) {
    const najbl = dyst.map((f) => f.dochodNajblizszy).filter(Boolean).sort((a, b) => klucz(a!).localeCompare(klucz(b!)))[0];
    stats.push({ label: 'Dochody 12M', value: plnZnak(dyst.reduce((a, f) => a + (f.income12m ?? 0), 0)), sub: najbl ? `najbliższa wypłata ${najbl}` : 'wypłacone na rachunek' });
  }
  return (
    <section className="resultCard">
      <div className="resultCard__lead">
        <span className="resultCard__caption">Wartość bieżąca</span>
        <div className="resultCard__amountRow">
          <Amount int={calosc} dec={`,${dec} PLN`} className="resultCard__amount" />
        </div>
        <span className="resultCard__note resultCard__note--left">
          {FIZ_SUMMARY.share}
        </span>
      </div>
      <div className="divider" />
      <div className={`resultCard__stats ${stats.length > 4 ? 'resultCard__stats--5' : ''}`}>
        {stats.map((m) => (
          <div className="resultStat" key={m.label}>
            <span className="resultStat__label">{m.label}</span>
            <span className="resultStat__value">{m.value}</span>
            <span className="resultStat__sub">{m.sub}</span>
          </div>
        ))}
      </div>
      <div className="divider" />
      <div className="corpCounters">
        <span className="corpCounter">
          Fundusze<strong>{FIZ_FUNDS.length}</strong>
        </span>
        <span className="corpCounter">
          Certyfikaty<strong>{certyfikaty} szt.</strong>
        </span>
        <span className="corpCounter">
          Rachunki<strong>{FIZ_KONTA.length}</strong>
        </span>
        <span className="corpCounter">
          Żądania wykupu w realizacji<strong>{Object.keys(zlozone).length}</strong>
        </span>
      </div>
    </section>
  );
}

/* Struktura portfela: fundusz rozwija sie do serii certyfikatow (rozmowa z T. Milkosiem 28.12.2026 —
   klient czesto ma kilka serii tego samego funduszu i chce widziec wynik kazdej). Tabela z grupami
   jak na FIO; wartosc i wynik od zakupu w osobnych kolumnach zamiast przelacznika. */
const procOd = (wyn: number, koszt: number) => {
  const v = koszt > 0 ? (wyn / koszt) * 100 : 0;
  return `${v > 0 ? '+' : v < 0 ? '−' : ''}${Math.abs(v).toFixed(1).replace('.', ',')}%`;
};
const stos = (a: ReactNode, b: ReactNode) => (
  <span className="fioGrp__stack">
    {a}
    <span className="fioGrp__sub">{b}</span>
  </span>
);

function Structure({ scope }: { scope: ReactNode }) {
  const [full, setFull] = useState(false);
  const wiersze = [...FIZ_FUNDS].sort((a, b) => fizValue(b) - fizValue(a));
  const [otwarte, setOtwarte] = useState<string[]>([]);
  const wszystkie = otwarte.length === wiersze.length;
  return (
    <section className="corpSection">
      <FizFullTableV10 open={full} onClose={() => setFull(false)} scope={scope} title={TITLE} />
      <div className="corpSection__head">
        <div className="corpSection__text">
          <h2 className="sectionTitle">Struktura portfela</h2>
          <span className="corpNote">fundusze i serie certyfikatów</span>
        </div>
        <div className="corpSection__actions">
          <button type="button" className="btn" onClick={() => setOtwarte(wszystkie ? [] : wiersze.map((f) => f.id))}>
            {wszystkie ? 'Zwiń wszystkie' : 'Rozwiń wszystkie'}
          </button>
          <button type="button" className="btn" onClick={() => setFull(true)}>
            <Maximize2 size={14} />
            Pełna tabela
          </button>
        </div>
      </div>
      <GroupTableV10
        className="fizGrp"
        cols="minmax(0, 1fr) 90px 120px 130px 120px 140px 130px 16px"
        head={['Fundusz / seria', 'Certyfikaty', 'Cena nabycia', 'Wycena certyfikatu', 'Najbliższy wykup', 'Wartość bieżąca', 'Wynik od zakupu']}
        open={otwarte}
        onToggle={(k) => setOtwarte((o) => (o.includes(k) ? o.filter((x) => x !== k) : [...o, k]))}
        groups={wiersze.map((f: FizFund) => {
          const serie = fizSerie(f);
          return {
            key: f.id,
            title: f.name,
            sub: `${f.series} · ${f.account}`,
            cells: [`${f.count} szt.`, stos(pln(f.cost / f.count), 'średnio'), stos(pln(f.price), f.priceDate), stos(f.window, f.frequency)],
            meta: `${f.count} szt. · wykup ${f.window}`,
            value: pln(fizValue(f)),
            res: { main: procOd(fizValue(f) - f.cost, f.cost), sub: plnZnak(fizValue(f) - f.cost) },
            rows: serie.map((sr) => {
              const wart = Math.round(sr.count * f.price * 100) / 100;
              return {
                key: `${f.id}-${sr.name}`,
                title: sr.name.charAt(0).toUpperCase() + sr.name.slice(1),
                sub: sr.date ? `nabyta ${sr.date}` : f.account,
                cells: [`${sr.count} szt.`, pln(sr.cost / sr.count), pln(f.price), null],
                meta: `${sr.count} szt. po ${pln(sr.cost / sr.count)}`,
                value: pln(wart),
                res: { main: procOd(wart - sr.cost, sr.cost), sub: plnZnak(wart - sr.cost) },
              };
            }),
          };
        })}
        sum={{
          key: 'razem',
          title: 'Razem',
          cells: [`${certyfikaty} szt.`, null, null, null],
          meta: `${funduszeOdm(FIZ_FUNDS.length)} · ${certyfikaty} szt.`,
          value: pln(wartosc),
          res: { main: procOd(wartosc - koszt, koszt), sub: plnZnak(wartosc - koszt) },
        }}
      />
    </section>
  );
}

/* Okna wykupu — w FIZ certyfikaty odkupuje sie tylko w wyznaczone dni wyceny;
   zadanie trzeba zlozyc wczesniej. Zastepuje zapadalnosc z ekranow obligacji. */
function Windows() {
  const { zlozone, otworz } = useContext(ZadaniaCtx);
  const wiersze = [...FIZ_FUNDS].sort((a, b) => klucz(a.window).localeCompare(klucz(b.window)) || fizValue(b) - fizValue(a));
  const otwarte = FIZ_FUNDS.filter((f) => otwarteOkno(f) && !zlozone[f.id]);
  return (
    <section className="corpSection">
      <div className="corpSection__head">
        <div className="corpSection__text">
          <h2 className="sectionTitle">Okna wykupu</h2>
          {otwarte.length > 0 && (
            <p className="corpSection__sub">
              Wykup {najblizsze.window} · żądania przyjmujemy do {najblizsze.windowRequest}
            </p>
          )}
        </div>
      </div>
      <div className="corpCard corpShell">
        <div className="corpShell__inner">
          <div className="opsTable">
            <div className="opsRow opsRow--head fizWin">
              <span>Fundusz</span>
              <span className="is-num">Złóż żądanie do</span>
              <span className="is-num">Dzień wykupu</span>
              <span className="is-num">Środki na rachunku do</span>
              <span className="is-num">Status</span>
            </div>
            {wiersze.map((f) => {
              const otw = otwarteOkno(f);
              const z = zlozone[f.id];
              return (
                <div className="opsRow fizWin" key={f.id}>
                  <span className="opsRow__name">
                    {f.name}
                    <span className="opsRow__sub">
                      {f.count} szt. · {pln(fizValue(f))}
                    </span>
                  </span>
                  <span className="is-num">{f.windowRequest}</span>
                  <span className="is-num">{f.window}</span>
                  <span className="is-num">{f.windowPayout}</span>
                  <span className="is-num opsRow__status">
                    {z ? (
                      <OpStatus tone="done" label={`Złożone · ${z} szt.`} />
                    ) : otw ? (
                      <OpStatus tone="pending" label={`Otwarte do ${f.windowRequest.slice(0, 5)}`} onClick={() => otworz(f.id)} />
                    ) : (
                      'Jeszcze nieotwarte'
                    )}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
        <div className="corpShell__foot">
          <div className="corpSection__foot corpShell__row">
            <span className="corpNote">Kwota wykupu = liczba certyfikatów × wycena z dnia wykupu</span>
          </div>
        </div>
      </div>
    </section>
  );
}

/* Zadanie wykupu: fundusz z otwartym oknem i liczba certyfikatow → potwierdzenie → przyjete. */
export function ZadanieOkno({ start, onClose, onDone }: { start?: string; onClose: () => void; onDone: (id: string, n: number) => void }) {
  const { zlozone } = useContext(ZadaniaCtx);
  const lista = FIZ_FUNDS.filter((x) => otwarteOkno(x) && !zlozone[x.id]);
  const [krok, setKrok] = useState<1 | 2 | 3>(1);
  /* Inicjalizator leniwy: po zlozeniu ostatniego zadania lista jest pusta, a okno jeszcze pokazuje krok 3. */
  const [id, setId] = useState(() => (start && lista.some((x) => x.id === start) ? start : lista[0].id));
  const [ile, setIle] = useState('');
  const f = FIZ_FUNDS.find((x) => x.id === id) ?? lista[0];
  const n = Math.floor(parseZl(ile));
  const blad = n > f.count ? `Masz ${f.count} szt. certyfikatów tego funduszu.` : undefined;
  const ok = n > 0 && !blad;
  const sub = `Wykup ${f.window} · żądania do ${f.windowRequest}`;
  const rows: [string, string][] = [
    ['Fundusz', f.name],
    ['Liczba certyfikatów', `${n} szt. z ${f.count}`],
    ['Szacunkowa kwota', `${pln(n * f.price)} wg wyceny z ${f.priceDate}`],
    ['Dzień wykupu', f.window],
    ['Środki na rachunku', `${f.account} · do ${f.windowPayout}`],
  ];
  if (krok === 3)
    return (
      <Modal title="Żądanie złożone" sub={f.name} size="sm" bodyClassName="formBody" onClose={onClose} foot={<button type="button" className="btn btn--primary" onClick={onClose}>Gotowe</button>}>
        <div className="cfDone cfDone--modal">
          <span className="cfDone__icon" aria-hidden="true">
            <Check size={22} />
          </span>
          <h3 className="cfDone__title">Przyjęliśmy żądanie wykupu</h3>
          <p className="cfDone__sub">
            Fundusz odkupi {n} szt. certyfikatów {f.window} po wycenie z tego dnia. Środki trafią na rachunek {f.account} do {f.windowPayout}.
          </p>
        </div>
      </Modal>
    );
  if (krok === 2)
    return (
      <Modal
        title="Potwierdź żądanie wykupu"
        sub={sub}
        size="sm"
        bodyClassName="formBody"
        onClose={onClose}
        foot={
          <>
            <button type="button" className="btn" onClick={() => setKrok(1)}>
              Wstecz
            </button>
            <button
              type="button"
              className="btn btn--primary"
              onClick={() => {
                onDone(f.id, n);
                setKrok(3);
              }}
            >
              Potwierdzam
            </button>
          </>
        }
      >
        <div className="cfData cfData--plain">
          {rows.map(([l, v]) => (
            <div className="cfData__row cfData__row--plain" key={l}>
              <span className="cfData__label">{l}</span>
              <span className="cfData__value">{v}</span>
            </div>
          ))}
        </div>
      </Modal>
    );
  return (
    <Modal
      title="Złóż żądanie wykupu"
      sub={sub}
      size="sm"
      bodyClassName="formBody"
      onClose={onClose}
      hint={n > 0 && !blad ? `Szacunkowo ${pln(n * f.price)} wg wyceny z ${f.priceDate}` : undefined}
      foot={
        <>
          <button type="button" className="btn" onClick={onClose}>
            Anuluj
          </button>
          <button type="button" className="btn btn--primary" aria-disabled={!ok} onClick={() => ok && setKrok(2)}>
            Dalej
          </button>
        </>
      }
    >
      <span className="cfField__label">Fundusz</span>
      <PickSelect
        label="Fundusz"
        search="Szukaj funduszu"
        empty="Brak funduszy pasujących do"
        value={f.id}
        onChange={(v) => {
          setId(v);
          setIle('');
        }}
        options={lista.map((x) => ({ id: x.id, name: x.name, sub: `${x.count} szt. · wycena ${pln(x.price)} z ${x.priceDate}`, value: pln(fizValue(x)) }))}
      />
      <span className="cfField__label cfField__label--gap">Liczba certyfikatów</span>
      <AmountInput
        size="lg"
        integer
        currency="szt."
        placeholder="0"
        value={ile}
        onChange={setIle}
        error={blad}
        hint={`Masz ${f.count} szt.`}
        chips={[{ label: `Wszystkie — ${f.count} szt.`, value: f.count }]}
      />
    </Modal>
  );
}

function Closed() {
  const [okres, setOkres] = useState('Od początku');
  const lata = ['Od początku', ...Array.from(new Set(FIZ_CLOSED.map((r) => r.period.slice(-4)))).sort().reverse()];
  const rows = FIZ_CLOSED.filter((r) => okres === 'Od początku' || r.period.endsWith(okres));
  return (
    <section className="corpSection">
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
              <span>Fundusz</span>
              <span>Okres inwestycji</span>
              <span>Certyfikaty</span>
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
                <span className="closedRow__rate">{r.count}</span>
                <span className="is-num">{r.invested}</span>
                <span className="is-num">{r.received}</span>
                <span className="is-num is-positive">{r.result}</span>
                <span className="is-num">{r.irr}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

function Ops() {
  const openOps = useOpsNav();
  const okresy = ['Od początku', ...Array.from(new Set<string>(FIZ_OPS.map((o) => o.date.slice(-4))))];
  const typy = useMemo(() => ['Wszystkie typy', ...Array.from(new Set<string>(FIZ_OPS.map((o) => o.type)))], []);
  const [okres, setOkres] = useState('Od początku');
  const [typ, setTyp] = useState('Wszystkie typy');
  const rows = FIZ_OPS.filter((o) => (okres === 'Od początku' || o.date.endsWith(okres)) && (typ === 'Wszystkie typy' || o.type === typ));
  return (
    <section className="corpSection">
      <div className="corpSection__head">
        <div className="corpSection__text">
          <h2 className="sectionTitle">Operacje</h2>
        </div>
        <div className="corpSection__actions">
          <DropdownV10 label="Okres" options={okresy} value={okres} onChange={setOkres} />
          <DropdownV10 label="Typ operacji" options={typy} value={typ} onChange={setTyp} />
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
            {rows.slice(0, NA_START).map((o) => (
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
            {rows.length === 0 && <p className="corpNote otEmpty">Brak operacji dla wybranych filtrów.</p>}
          </div>
        </div>
        <div className="corpShell__foot">
          <div className="corpSection__foot corpShell__row">
            <span className="corpNote">
              Wyświetlono {Math.min(rows.length, NA_START)} z {rows.length} operacji
            </span>
            <span className="corpLink" role="link" tabIndex={0} onClick={() => openOps?.(FIZ_KONTA.map((k) => k.id))}>
              Zobacz wszystkie w Operacjach
              <ChevronRight size={14} />
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}

export function FizV10({ onBack, onOpenClass }: { onBack: () => void; onOpenClass?: (id: string) => void }) {
  const KONTA: AccountOption[] = FIZ_KONTA;
  const [konta, setKonta] = useState<string[]>(KONTA.map((k) => k.id));
  const [zlozone, setZlozone] = useState<Record<string, number>>({});
  const [okno, setOkno] = useState<{ start?: string } | null>(null);
  const { holderRef, bar } = useScreenBarV10(true, <ClassSwitch onBack={onBack} compact current="fiz" title={TITLE} onOpenClass={onOpenClass} />, [konta.length, Object.keys(zlozone).length]);
  return (
    <ZadaniaCtx.Provider value={{ zlozone, otworz: (id) => setOkno({ start: id }) }}>
    <div className="screenOuter fizScreen">
      {bar}
      <div className="screen">
        <div className="content content--airy">
          <Breadcrumbs
            items={[
              { label: 'Portfel', onClick: onBack },
              { label: 'Aktywa', onClick: onBack },
              { label: TITLE },
            ]}
          />
          <div className="corpHead corpHead--center">
            <div className="corpHead__text">
              <ClassSwitch onBack={onBack} current="fiz" title={TITLE} onOpenClass={onOpenClass} />
            </div>
            <div className="corpHead__dock" ref={holderRef}>
              <div className="corpHead__scope">
                <AccountFilterV10 options={KONTA} value={konta} onChange={setKonta} />
                {/* Akcja klasy obok zakresu rachunkow — tylko gdy jest otwarte okno wykupu. */}
                {FIZ_FUNDS.some((f) => otwarteOkno(f) && !zlozone[f.id]) && (
                  <button type="button" className="btn btn--primary" onClick={() => setOkno({})}>
                    Złóż żądanie wykupu
                  </button>
                )}
              </div>
            </div>
          </div>
          <Summary />
          <FundAnalysisV10
            okresy={FIZ_ANALIZA}
            start="12M"
            bezZakresu
            title="Zmiana wyceny i dochody"
            sub="wycena certyfikatów raz na kwartał, dochody wypłacone przez fundusze"
          />
          <Structure scope={<AccountFilterV10 options={KONTA} value={konta} onChange={setKonta} />} />
          <Windows />
          <Closed />
          <Ops />
        </div>
      </div>
      {okno && <ZadanieOkno start={okno.start} onClose={() => setOkno(null)} onDone={(id, n) => setZlozone((z) => ({ ...z, [id]: n }))} />}
    </div>
    </ZadaniaCtx.Provider>
  );
}
