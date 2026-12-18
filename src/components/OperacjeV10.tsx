import { useMemo, useState } from 'react';
import { Breadcrumbs } from './Breadcrumbs';
import { Amount } from './ui';
import { AccountFilterV10 } from './AccountFilterV10';
import { DropdownV10 } from './DropdownV10';
import { DateRangeV10, type DateRangeValue } from './DateRangeV10';
import { LoadMore } from './LoadMore';
import { OpStatus, OpType } from './OpsBitsV10';
import { useScreenBarV10 } from './ScreenBarV10';
import { Download } from '../icons/Feather';
import { filtruj, operacje, podsumowanieOkresu, OP_KATEGORIE, OP_OD, OP_RACHUNKI, type OpKategoria, type Operacja } from '../data/operacjeV10';
import type { ClientId } from '../data/clientsV10';

/* Nr 13: Historia operacji (Figma 1156:335, F01).
   Filtr strony (zakres dat, rachunki, typ) w naglowku — dotyczy calego
   ekranu: licznika, podsumowania okresu i tabeli. */

const TITLE = 'Historia operacji';
const DZIS = new Date(2026, 10, 20);
const [d0, m0, r0] = OP_OD.split('.').map(Number);
const START = new Date(r0, m0 - 1, d0);
const NA_START = 20;
const WSZYSTKIE = 'Wszystkie typy';

const DOMYSLNY: DateRangeValue = { from: new Date(2026, 8, 1), to: DZIS };
const klucz = (d: Date) => d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate();

/* Grupowanie tysiecy zawsze (tez 4 cyfry: „4 000,00”) — jak na reszcie ekranow. */
export const plnZnak = (n: number) => {
  const [int, dec] = Math.abs(n).toFixed(2).split('.');
  return `${n < 0 ? '−' : n > 0 ? '+' : ''}${int.replace(/\B(?=(\d{3})+(?!\d))/g, ' ')},${dec} PLN`;
};

export const operacjiLabel = (n: number) =>
  n === 1 ? 'operacja' : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? 'operacje' : 'operacji';

const nazwaRachunku = (id: string) => OP_RACHUNKI.find((r) => r.id === id)?.name ?? id;

const fmt = (d: Date) => `${String(d.getDate()).padStart(2, '0')}.${String(d.getMonth() + 1).padStart(2, '0')}.${d.getFullYear()}`;

/* Podsumowanie okresu — jak karta wyniku na ekranach Obligacji: wynik
   w zakresie (liczba operacji) i cztery kafle z tego samego zbioru co tabela.
   Kafel bez operacji w zakresie zostaje (uklad nie skacze), przygaszony. */
function Podsumowanie({ rows, zakres }: { rows: Operacja[]; zakres: DateRangeValue }) {
  const p = podsumowanieOkresu(rows);
  const ile = (k: OpKategoria[]) => rows.filter((o) => k.includes(o.kategoria)).length;
  const kafle = [
    { label: 'Wpłaty', value: p.wplaty, n: ile(['wplata']) },
    { label: 'Wypłaty', value: p.wyplaty, n: ile(['wyplata']) },
    { label: 'Odsetki i wykupy', value: p.odsetkiWykupy, n: ile(['odsetki', 'wykup']) },
    { label: 'Prowizje', value: p.prowizje, n: ile(['prowizja']) },
  ];
  return (
    <section className="resultCard">
      <div className="resultCard__lead">
        <span className="resultCard__caption">Wynik w zakresie</span>
        <div className="resultCard__amountRow">
          <Amount int={String(rows.length)} dec={` ${operacjiLabel(rows.length)}`} className="resultCard__amount" />
        </div>
        <span className="resultCard__note resultCard__note--left">
          {fmt(zakres.from)} – {fmt(zakres.to)}
        </span>
      </div>
      <div className="divider" />
      <div className="resultCard__stats">
        {kafle.map((k) => (
          <div className={`resultStat ${k.n === 0 ? 'opsSummary__stat--empty' : ''}`} key={k.label}>
            <span className="resultStat__label">{k.label}</span>
            <span className="resultStat__value">{plnZnak(k.value)}</span>
            <span className="resultStat__sub">
              {k.n} {operacjiLabel(k.n)}
            </span>
          </div>
        ))}
      </div>
    </section>
  );
}

/* Filtr lokalny tabeli (Figma F03) — zaweza tylko liste; licznik strony
   i podsumowanie okresu zostaja przy filtrze strony. */
const GRUPY: { label: string; kat?: OpKategoria[] }[] = [
  { label: 'Wszystkie operacje' },
  { label: 'Kupno i sprzedaż', kat: ['kupno', 'sprzedaz'] },
  { label: 'Wpłaty, wypłaty i transfery', kat: ['wplata', 'wyplata', 'transfer'] },
  { label: 'Odsetki i wykupy', kat: ['odsetki', 'wykup'] },
];

/* Eksport — CSV z filtrem strony (bez zawezenia tabeli, jak w Figmie F03).
   Srednik i BOM: Excel w polskich ustawieniach otwiera bez kreatora. */
function eksportCsv(rows: Operacja[], zakres: DateRangeValue) {
  const pole = (v: string) => (/[;"\n]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v);
  const linie = [
    ['Data', 'Rachunek', 'Typ operacji', 'Instrument', 'Kwota', 'Waluta', 'Status'],
    ...rows.map((o) => [o.date, nazwaRachunku(o.account), o.type, o.instrument, o.amount.toFixed(2).replace('.', ','), o.cur, o.status]),
  ].map((r) => r.map(pole).join(';'));
  const blob = new Blob(['\ufeff' + linie.join('\r\n')], { type: 'text/csv;charset=utf-8' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = `operacje_${fmt(zakres.from)}-${fmt(zakres.to)}.csv`;
  a.click();
  URL.revokeObjectURL(a.href);
}

function Tabela({ rows: zStrony, zakres }: { rows: Operacja[]; zakres: DateRangeValue }) {
  const [wiecej, setWiecej] = useState(false);
  const [grupa, setGrupa] = useState(GRUPY[0].label);
  const g = GRUPY.find((x) => x.label === grupa);
  const rows = g?.kat ? zStrony.filter((o) => g.kat!.includes(o.kategoria)) : zStrony;
  const widoczne = wiecej ? rows : rows.slice(0, NA_START);
  return (
    <section className="corpSection">
      <div className="corpSection__head">
        <div className="corpSection__text">
          <h2 className="sectionTitle">Operacje</h2>
          {rows.length !== zStrony.length && (
            <p className="corpSection__sub">
              {rows.length} z {zStrony.length} {operacjiLabel(zStrony.length)}
            </p>
          )}
        </div>
        <div className="corpSection__actions">
          <DropdownV10 label="Zakres tabeli" options={GRUPY.map((x) => x.label)} value={grupa} onChange={(v) => { setGrupa(v); setWiecej(false); }} />
          <button type="button" className="btn" disabled={zStrony.length === 0} onClick={() => eksportCsv(zStrony, zakres)}>
            <Download size={14} />
            Eksport CSV
          </button>
        </div>
      </div>
      <div className="corpCard corpShell">
        <div className="corpShell__inner">
          <div className="opsTable">
            <div className="opsRow opsRow--hist opsRow--head">
              <span>Data</span>
              <span>Rachunek</span>
              <span>Typ operacji</span>
              <span>Instrument</span>
              <span className="is-num">Kwota</span>
              <span className="is-num">Status</span>
            </div>
            {widoczne.map((o) => (
              <div className="opsRow opsRow--hist" key={o.id}>
                <span>{o.date}</span>
                <span>{nazwaRachunku(o.account)}</span>
                <OpType type={o.type} negative={o.amount < 0} />
                <span className="opsRow__name">{o.instrument}</span>
                <span className={`is-num ${o.amount < 0 ? '' : 'is-positive'}`}>{plnZnak(o.amount)}</span>
                <span className="is-num opsRow__status">
                  <OpStatus status={o.status} />
                </span>
              </div>
            ))}
            {rows.length === 0 && <p className="corpNote otEmpty">Brak operacji dla wybranych filtrów.</p>}
          </div>
        </div>
        {rows.length > NA_START && (
          <div className="corpShell__foot">
            <LoadMore remaining={rows.length - NA_START} expanded={wiecej} onToggle={() => setWiecej((w) => !w)} />
          </div>
        )}
      </div>
    </section>
  );
}

export function OperacjeV10({ client, onBack, konta: naStart }: { client: ClientId; onBack: () => void; konta?: string[] }) {
  const wszystkie = useMemo(() => operacje(client), [client]);
  /* Z linku „Zobacz wszystkie w Operacjach”: cala historia, rachunki z ekranu, z ktorego przyszedl klient. */
  const [zakres, setZakres] = useState<DateRangeValue>(naStart ? { from: START, to: DZIS, preset: 'Od początku' } : DOMYSLNY);
  const [konta, setKonta] = useState<string[]>(naStart?.length ? OP_RACHUNKI.map((r) => r.id).filter((id) => naStart.includes(id)) : OP_RACHUNKI.map((r) => r.id));
  const [typ, setTyp] = useState(WSZYSTKIE);

  const kat = OP_KATEGORIE.find((k) => k.label === typ);
  const rows = filtruj(wszystkie, {
    from: klucz(zakres.from),
    to: klucz(zakres.to),
    accounts: konta,
    kategorie: kat ? [kat.id] : OP_KATEGORIE.map((k) => k.id),
  });
  const zawezone =
    zakres.from.getTime() !== DOMYSLNY.from.getTime() || zakres.to.getTime() !== DOMYSLNY.to.getTime() || konta.length !== OP_RACHUNKI.length || typ !== WSZYSTKIE;
  const wyczysc = () => {
    setZakres(DOMYSLNY);
    setKonta(OP_RACHUNKI.map((r) => r.id));
    setTyp(WSZYSTKIE);
  };

  const { holderRef, bar } = useScreenBarV10(true, TITLE, [konta.length, typ, zakres]);

  return (
    <div className="screenOuter opsScreen">
      {bar}
      <div className="screen">
        <div className="content content--airy">
          <Breadcrumbs items={[{ label: 'Portfel', onClick: onBack }, { label: 'Operacje' }, { label: TITLE }]} />
          <div className="corpHead corpHead--center">
            <div className="corpHead__text">
              <h1 className="corpHead__title">{TITLE}</h1>
            </div>
            <div className="corpHead__dock" ref={holderRef}>
              <div className="corpHead__scope">
                {zawezone && (
                  <button type="button" className="acctFilter__link" onClick={wyczysc}>
                    Wyczyść filtry
                  </button>
                )}
                <DateRangeV10 today={DZIS} wstecz start={START} value={zakres} onChange={setZakres} />
                <AccountFilterV10 options={OP_RACHUNKI} value={konta} onChange={setKonta} />
                <DropdownV10 label="Typ operacji" options={[WSZYSTKIE, ...OP_KATEGORIE.map((k) => k.label)]} value={typ} onChange={setTyp} />
              </div>
            </div>
          </div>
          <Podsumowanie rows={rows} zakres={zakres} />
          <Tabela key={`${zakres.from.getTime()}-${zakres.to.getTime()}-${konta.join()}-${typ}`} rows={rows} zakres={zakres} />
        </div>
      </div>
    </div>
  );
}
