import { useOpsNav } from './opsNav';
/* Karta rachunku w stylistyce nr 10 — tresc z wireframe'u 1130:27.
   Sklada sie z tych samych klockow co reszta nr 10: naglowek ekranu jak na
   obligacjach, sekcje z tytulem i kontrolkami nad karta, tabele na cala
   szerokosc karty, kolory klas z palety nr 2. */

import { useMemo, useState } from 'react';
import { CashDrawerV10 } from './CashDrawerV10';
import type { CashDetail, CashKind, CashRow } from '../data/cashV10';
import { AccountSwitch, type AccountOption } from './AccountSwitch';
import { Breadcrumbs } from './Breadcrumbs';
import { Switch } from './Checkbox';
import { Note } from './Note';
import { V10_ACCOUNT_DETAIL, type AccountCashBox, type V10AccountDetail } from '../data/accountV10';
import { META } from './Portfolio';
import { Amount, KeyValue } from './ui';
import { OpStatus, OpType } from './OpsBitsV10';
import { DropdownV10 } from './DropdownV10';
import { ChevronRight, Download } from '../icons/Feather';

/* Trzy kafelki gotowki jak na Portfelu: wolna, zablokowana, w drodze. Brakujace
   zostaja na miejscu z zerem i przygaszone, zeby uklad nie skakal miedzy rachunkami. */
const KAFELKI: { label: string; note: string }[] = [
  { label: 'Wolna gotówka', note: 'Brak wolnej gotówki' },
  { label: 'Gotówka zablokowana', note: 'Brak blokad na rachunku' },
  { label: 'Środki w drodze', note: 'Brak środków w drodze' },
];
const zero = (label: string, note: string): AccountCashBox => ({
  label,
  amount: '0',
  decimals: ',00 PLN',
  currencies: [
    { cur: 'PLN', amount: '—' },
    { cur: 'EUR', amount: '—' },
    { cur: 'USD', amount: '—' },
  ],
  note,
});
export const trzyKafelki = (cash: AccountCashBox[]) => KAFELKI.map((k) => cash.find((c) => c.label === k.label) ?? zero(k.label, k.note));

/* Kafelek gotowki — ten sam co na Portfelu (cashCard): etykieta, kwota, jedna linia,
   waluty bez kresek. Bez USD i bez notki; pusty kafelek przygaszony, z myslnikami. */
export function CashBox({ box, onOpen }: { box: AccountCashBox; onOpen?: () => void }) {
  const pusty = box.amount.replace(/\s/g, '') === '0';
  const open = pusty ? undefined : onOpen;
  return (
    <article
      className={`cashCard ${pusty ? 'cashCard--empty' : ''} ${open ? 'cashCard--link' : ''}`}
      role={open ? 'button' : undefined}
      tabIndex={open ? 0 : undefined}
      onClick={open}
      onKeyDown={open ? (e) => e.key === 'Enter' && open() : undefined}
    >
      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        <span className="cashCard__head">
          <span className="cashCard__label" style={{ flex: 1 }}>
            {box.label}
          </span>
          <ChevronRight size={18} className="cashCard__chevIcon" />
        </span>
        <Amount int={box.amount} dec={box.decimals} className="cashCard__amount" />
      </div>
      <div className="divider" />
      <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
        {box.currencies
          .filter((c) => c.cur !== 'USD')
          .map((c) => (
            <KeyValue key={c.cur} label={c.cur} value={pusty ? '—' : c.amount} />
          ))}
      </div>
    </article>
  );
}

/* Szuflada kafelka na rachunku: ta sama co na Portfelu (CashDrawerV10), ale tylko z tym
   rachunkiem i z jego danymi — kwoty zgadzaja sie z kafelkiem, notka kafelka idzie do szuflady. */
const odmBlokad = (n: number) => `${n} ${n === 1 ? 'blokada' : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? 'blokady' : 'blokad'}`;
function szufladaRachunku(a: V10AccountDetail, id: string): Record<CashKind, CashDetail> {
  const det = (kind: CashKind): CashDetail => {
    const box = a.cash.find((c) => c.label === kind);
    const rows: CashRow[] = (box?.currencies ?? [])
      .filter((c) => c.amount !== '—')
      .map((c) => ({
        cur: c.cur as CashRow['cur'],
        title: kind === 'Gotówka zablokowana' && box?.note ? box.note : c.cur === 'PLN' ? `Rachunek ${a.name}` : `Subkonto ${c.cur}`,
        amount: `${c.amount} ${c.cur}`,
        sub: c.pln?.replace(/^≈\s*/, ''),
      }));
    return {
      sub: kind === 'Gotówka zablokowana' ? odmBlokad(rows.length) : box?.note ?? '',
      accounts: rows.length ? [{ id, name: a.name, number: a.number, rows }] : [],
    };
  };
  return { 'Wolna gotówka': det('Wolna gotówka'), 'Gotówka zablokowana': det('Gotówka zablokowana'), 'Środki w drodze': det('Środki w drodze') };
}

export function AccountV10({
  id,
  onBack,
  onOpenIssuer,
  onOpenSeries,
  onCash,
  onOferta,
  accounts,
  onSwitch,
}: {
  id: string;
  /** rachunki klienta do przelacznika w naglowku */
  accounts?: AccountOption[];
  onSwitch?: (id: string) => void;
  /** „Zobacz ofertę” na swiezo otwartym rachunku */
  onOferta?: () => void;
  /** ekran wplaty / wyplaty z tym rachunkiem wybranym na starcie */
  onCash?: (mode: 'wplata' | 'wyplata') => void;
  onBack: () => void;
  onOpenIssuer: (issuer: string) => void;
  onOpenSeries: (id: string) => void;
}) {
  const openOps = useOpsNav();
  const a = V10_ACCOUNT_DETAIL[id];
  const okresy = useMemo(
    () => ['Od początku', ...Array.from(new Set((V10_ACCOUNT_DETAIL[id]?.transactions ?? []).map((t) => t.date.slice(-4)))).sort().reverse()],
    [id]
  );
  const typy = useMemo(() => ['Wszystkie typy', ...Array.from(new Set((V10_ACCOUNT_DETAIL[id]?.transactions ?? []).map((t) => t.type)))], [id]);
  /* Notka o wyplacie z IKE/IKZE — zamknieta zostaje zamknieta (per rachunek, do wyczyszczenia przegladarki). */
  const [zamkniete, setZamkniete] = useState<string[]>(() => {
    try {
      return JSON.parse(localStorage.getItem('ms-notki-zamkniete') || '[]');
    } catch {
      return [];
    }
  });
  const zamknijNotke = (k: string) => {
    const next = [...zamkniete, k];
    setZamkniete(next);
    try {
      localStorage.setItem('ms-notki-zamkniete', JSON.stringify(next));
    } catch {
      /* brak storage */
    }
  };
  const [okres, setOkres] = useState('Od początku');
  const [typ, setTyp] = useState('Wszystkie typy');
  /* OKI: przelacznik automatycznego transferu (P04 wlaczony / wylaczony) */
  const [transferOn, setTransferOn] = useState(() => V10_ACCOUNT_DETAIL[id]?.transfer?.on ?? false);

  const [szuflada, setSzuflada] = useState<CashKind | null>(null);
  const rows = useMemo(
    () =>
      (a?.transactions ?? []).filter(
        (t) => (okres === 'Od początku' || t.date.endsWith(okres)) && (typ === 'Wszystkie typy' || t.type === typ)
      ),
    [a, okres, typ]
  );

  if (!a) return null;

  const emerytalny = a.type === 'ike' || a.type === 'ikze';
  const emitenci = a.groups.find((g) => g.asset === 'corp')?.positions.length ?? 0;
  const fundusze = a.groups
    .filter((g) => g.asset === 'fiz' || g.asset === 'fio')
    .reduce((n, g) => n + g.positions.length, 0);

  return (
    <div className="screenOuter">
      <div className="screen">
        <div className="content content--airy">
          <Breadcrumbs
            items={[
              { label: 'Portfel', onClick: onBack },
              { label: 'Rachunki', onClick: onBack },
              { label: a.name },
            ]}
          />

          <div className="corpHead">
            <div className="corpHead__text">
              {accounts && accounts.length > 1 && onSwitch ? (
                <AccountSwitch current={{ id, name: a.name, number: a.number }} options={accounts} onChange={onSwitch} />
              ) : (
                <h1 className="corpHead__title">{a.name}</h1>
              )}
              <p className="corpHead__sub">
                {a.kind} · {a.number}
              </p>
            </div>
            <div className="acctValue">
              <span className="acctValue__label">Wartość rachunku</span>
              <Amount int={a.amount} dec={a.decimals} className="acctValue__amount" />
            </div>
          </div>

          <section className="corpSection">
            <div className="corpSection__head">
              <h2 className="sectionTitle">Gotówka na rachunku</h2>
              <div className="corpSection__actions">
                {/* Glowna akcja gotowki — grafitowa, jak „Wpłać” na Portfelu. */}
                <button type="button" className="btn btn--primary" onClick={() => onCash?.('wplata')}>
                  Wpłać
                </button>
                {emerytalny ? (
                  /* Z IKE/IKZE nie ma zwyklej wyplaty — tylko transfer do innej instytucji. */
                  <button type="button" className="btn">
                    Wypłata transferowa
                  </button>
                ) : (
                  <>
                    <button type="button" className="btn" onClick={() => onCash?.('wyplata')}>
                      Wypłać
                    </button>
                    <button type="button" className="btn">
                      Przelej
                    </button>
                  </>
                )}
              </div>
            </div>
            <div className="acctCashGrid">
              {trzyKafelki(a.cash).map((b) => (
                <CashBox box={b} key={b.label} onOpen={() => setSzuflada(b.label as CashKind)} />
              ))}
            </div>
          </section>

          {a.transfer && (
            <section className="corpSection">
              <div className="corpSection__head">
                <h2 className="sectionTitle">Automatyczny transfer nadwyżki</h2>
                {/* Sterowanie sekcji w naglowku (zasada nr 13), nie w karcie. */}
                <div className="corpSection__actions">
                  <span className="amBmToggle">
                    <span className="amBmToggle__label">{transferOn ? 'Włączony' : 'Wyłączony'}</span>
                    <Switch checked={transferOn} onChange={setTransferOn} label="Automatyczny transfer nadwyżki" />
                  </span>
                  <button type="button" className="btn">
                    Zmień ustawienia transferu
                  </button>
                </div>
              </div>
              <div className="corpCard corpShell">
                <div className="corpShell__inner okiTr">
                  <p className="okiTr__sub">
                    {transferOn
                      ? 'Nadwyżkę gotówki ponad ustalony próg przenosimy z OKI na rachunek Główny. Środki, których nie wykorzystasz na zapisy, wracają tam, skąd możesz nimi swobodnie dysponować.'
                      : 'Możemy automatycznie przenosić nadwyżkę gotówki ponad ustalony próg z OKI na rachunek Główny. Dziś musisz robić to ręcznie przez „Przelej”.'}
                  </p>
                  <div className={`resultCard__stats okiTr__stats ${transferOn ? '' : 'is-off'}`}>
                    {a.transfer.facts.map((f) => (
                      <div className="resultStat" key={f.label}>
                        <span className="resultStat__label">{f.label}</span>
                        <span className="resultStat__value">{f.value}</span>
                      </div>
                    ))}
                  </div>
                </div>
                <div className="corpShell__foot">
                  <div className="corpSection__foot corpShell__row">
                    <span className="corpNote">Ostatni transfer {a.transfer.last}</span>
                    <span className="corpLink" role="link" tabIndex={0}>
                      Szczegóły transferu
                      <ChevronRight size={14} />
                    </span>
                  </div>
                </div>
              </div>
            </section>
          )}

          {a.limit && (
            <section className="corpSection">
              {/* Jak kazda sekcja wzorca: tytul nad karta, nie w karcie. */}
              <div className="corpSection__head">
                <h2 className="sectionTitle">{a.limit.title}</h2>
              </div>
              <div className="acctCard acctLimit">
                <div className="acctLimit__row">
                  <span className="acctLimit__value">
                    {a.limit.value.split(' z ')[0]}
                    <span className="acctLimit__of"> z {a.limit.value.split(' z ')[1]}</span>
                  </span>
                  <span className="acctLimit__sub">{Math.round(a.limit.progress * 100)}% wykorzystane</span>
                </div>
                <span className="acctLimit__bar" role="progressbar" aria-valuenow={Math.round(a.limit.progress * 100)} aria-valuemin={0} aria-valuemax={100}>
                  <span style={{ width: `${Math.min(100, a.limit.progress * 100)}%` }} />
                </span>
                <div className="acctLimit__row">
                  <span className="acctLimit__sub">{a.limit.sub}</span>
                  <span className="acctLimit__left">{a.limit.left.replace(/^pozostało/, 'Pozostało')}</span>
                </div>
              </div>
            </section>
          )}

          {emerytalny && !zamkniete.includes(`wyplata-${id}`) && (
            <Note tone="warn" className="acctRetNote" onClose={() => zamknijNotke(`wyplata-${id}`)} title={`Wypłata przed${a.type === 'ike' ? ' 60.' : ' 65.'} rokiem życia oznacza utratę ulgi podatkowej.`}>
              Wypłata transferowa przenosi środki do innej instytucji prowadzącej {a.name} bez utraty ulgi. Pełną wypłatę złożysz u opiekuna.
            </Note>
          )}


          {a.opened && (
            <section className="corpSection">
              <div className="corpSection__head">
                <h2 className="sectionTitle">{a.opened.title}</h2>
                <div className="corpSection__actions">
                  <button type="button" className="btn" onClick={onOferta}>
                    Zobacz ofertę
                  </button>
                </div>
              </div>
              <div className="acctCard acctOpened">
                <p className="acctOpened__text">{a.opened.text}</p>
              </div>
            </section>
          )}

          {a.groups.length > 0 && (
          <section className="corpSection">
            <div className="corpSection__head">
              <h2 className="sectionTitle">Aktywa na rachunku</h2>
            </div>
            {/* Skorupa jak w obligacjach, ale szara tylko od dolu (stopka z liczba). */}
            <div className="corpCard corpShell">
              <div className="corpShell__inner">
              <div className="acctAssets">
                {a.groups.map((g) => (
                  <div className="acctGroup" key={g.name}>
                    <div
                      className="acctGroup__head"
                      style={{ ['--seg' as string]: META[g.asset]?.colors['2'].legend }}
                    >
                      <span className="acctGroup__dot" />
                      <span className="acctGroup__name">{g.name}</span>
                      <span className="acctGroup__total">{g.total}</span>
                    </div>
                    {g.positions.map((p) => {
                      const open = p.link
                        ? () => (p.link!.kind === 'issuer' ? onOpenIssuer(p.link!.id) : onOpenSeries(p.link!.id))
                        : undefined;
                      return (
                        <div
                          className={`acctPos ${open ? 'acctPos--link' : ''}`}
                          key={p.name}
                          role={open ? 'link' : undefined}
                          tabIndex={open ? 0 : undefined}
                          onClick={open}
                          onKeyDown={open ? (e) => e.key === 'Enter' && open() : undefined}
                        >
                          <span className="acctPos__text">
                            <span className="acctPos__name">{p.name}</span>
                            <span className="acctPos__sub">{p.sub}</span>
                          </span>
                          <span className="acctPos__value">{p.value}</span>
                          <span className="acctPos__chev" aria-hidden="true">{open ? "›" : ""}</span>
                        </div>
                      );
                    })}
                  </div>
                ))}
              </div>
              </div>
              <div className="corpShell__foot">
                <div className="corpSection__foot corpShell__row">
                  <span className="corpNote">
                    {[emitenci ? `${emitenci} emitentów` : '', fundusze ? `${fundusze} funduszy` : ''].filter(Boolean).join(' · ')}
                  </span>
                </div>
              </div>
            </div>
          </section>
          )}

          {a.transactions.length > 0 && (
          /* Jak sekcja Operacje w Obligacjach (wzorzec): filtry i eksport w naglowku,
             5 ostatnich operacji, w stopce licznik i przejscie do Operacji. */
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
                  {rows.slice(0, 5).map((t) => (
                    <div className="opsRow" key={t.date + t.instrument}>
                      <span>{t.date}</span>
                      <OpType type={t.type} negative={!t.inflow} />
                      <span className="opsRow__name">{t.instrument}</span>
                      <span className={`is-num ${t.inflow ? 'is-positive' : ''}`}>{t.amount}</span>
                      <span className="is-num opsRow__status">
                        <OpStatus status={t.status} />
                      </span>
                    </div>
                  ))}
                  {rows.length === 0 && <p className="corpNote otEmpty">Brak operacji dla wybranych filtrów.</p>}
                </div>
              </div>
              <div className="corpShell__foot">
                <div className="corpSection__foot corpShell__row">
                  <span className="corpNote">
                    Wyświetlono {Math.min(rows.length, 5)} z {rows.length} operacji
                  </span>
                  <span className="corpLink" role="link" tabIndex={0} onClick={() => openOps?.([id])}>
                    Zobacz wszystkie w Operacjach
                    <ChevronRight size={14} />
                  </span>
                </div>
              </div>
            </div>
          </section>
          )}
        </div>
      </div>
      <CashDrawerV10
        kind={szuflada}
        currency="Łącznie"
        onClose={() => setSzuflada(null)}
        onOpenAccount={() => setSzuflada(null)}
        canOpen={() => false}
        detail={szufladaRachunku(a, id)}
      />
    </div>
  );
}
