/* Karta rachunku w stylistyce nr 10 — tresc z wireframe'u 1130:27.
   Sklada sie z tych samych klockow co reszta nr 10: naglowek ekranu jak na
   obligacjach, sekcje z tytulem i kontrolkami nad karta, tabele na cala
   szerokosc karty, kolory klas z palety nr 2. */

import { useMemo, useState } from 'react';
import { CashDrawerV10 } from './CashDrawerV10';
import type { CashDetail, CashKind, CashRow } from '../data/cashV10';
import { AccountSwitch, type AccountOption } from './AccountSwitch';
import { Breadcrumbs } from './Breadcrumbs';
import { SearchInput } from './Inputs';
import { LoadMore, NA_STRONE } from './LoadMore';
import { Switch } from './Checkbox';
import { Note } from './Note';
import { V10_ACCOUNT_DETAIL, V10_TX_TABS, type AccountCashBox, type V10AccountDetail } from '../data/accountV10';
import { META } from './Portfolio';
import { Amount, KeyValue, Pills } from './ui';
import { OpStatus, OpType } from './OpsBitsV10';
import { DropdownV10 } from './DropdownV10';
import { ChevronDown, ChevronRight } from '../icons/Feather';

function Select({ label }: { label: string }) {
  return (
    <button type="button" className="selectBtn">
      {label}
      <ChevronDown size={14} className="icon--muted" />
    </button>
  );
}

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
  const a = V10_ACCOUNT_DETAIL[id];
  const [tab, setTab] = useState<string>('Operacje');
  const [query, setQuery] = useState('');
  /* OKI: przelacznik automatycznego transferu (P04 wlaczony / wylaczony) */
  const [transferOn, setTransferOn] = useState(() => V10_ACCOUNT_DETAIL[id]?.transfer?.on ?? false);

  const [wiecej, setWiecej] = useState(false);
  const [szuflada, setSzuflada] = useState<CashKind | null>(null);
  const rows = useMemo(() => {
    if (!a) return [];
    const q = query.trim().toLowerCase();
    return a.transactions.filter((t) => {
      if (tab === 'Operacje' && t.kind !== 'operacja') return false;
      if (tab === 'Przepływy' && t.kind !== 'przeplyw') return false;
      if (tab === 'Zamknięte pozycje' && !t.closes) return false;
      return !q || t.instrument.toLowerCase().includes(q);
    });
  }, [a, tab, query]);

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
                    <button type="button" className="btn btn--ghost">
                      Przenieś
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
              </div>
              <div className="acctCard okiTr">
                <div className="okiTr__top">
                  <span className="okiTr__text">
                    <span className="okiTr__title">
                      {transferOn ? 'Funkcja włączona' : 'Funkcja wyłączona'}
                      <span className={`okiTr__badge ${transferOn ? 'is-on' : ''}`}>{transferOn ? 'działa' : 'nie działa'}</span>
                    </span>
                    <span className="okiTr__sub">
                      {transferOn
                        ? 'Nadwyżkę gotówki ponad ustalony próg przenosimy z OKI na rachunek Główny. Środki, których nie wykorzystasz na zapisy, wracają tam, skąd możesz nimi swobodnie dysponować.'
                        : 'Możemy automatycznie przenosić nadwyżkę gotówki ponad ustalony próg z OKI na rachunek Główny. Dziś musisz robić to ręcznie przez „Przenieś”.'}
                    </span>
                  </span>
                  <Switch checked={transferOn} onChange={setTransferOn} label="Automatyczny transfer nadwyżki" />
                </div>
                <dl className={`ikzeFacts okiTr__facts ${transferOn ? '' : 'is-off'}`}>
                  {a.transfer.facts.map((f) => (
                    <div key={f.label}>
                      <dt>{f.label}</dt>
                      <dd>{f.value}</dd>
                    </div>
                  ))}
                </dl>
                <div className="okiTr__foot">
                  <span className="okiTr__last">{transferOn ? `Ostatni transfer · ${a.transfer.last}` : `Ostatni transfer · ${a.transfer.last} (przed wyłączeniem)`}</span>
                  <span className="okiTr__actions">
                    <button type="button" className="btn">
                      Zmień ustawienia transferu
                    </button>
                    <button type="button" className="btn btn--ghost">
                      Szczegóły transferu
                    </button>
                  </span>
                </div>
              </div>
            </section>
          )}

          {emerytalny && (
            <Note className="acctRetNote" title={`Z ${a.name} nie wypłacisz środków tak jak z rachunku maklerskiego.`}>
              Zwykła wypłata przed
              {a.type === 'ike' ? ' 60.' : ' 65.'} rokiem życia oznacza utratę ulgi podatkowej dla całego rachunku. Dlatego zamiast
              „Wypłać” jest tu „Wypłata transferowa” — przeniesienie środków do innej instytucji prowadzącej {a.name}, które
              ulgi nie przerywa. Pełną wypłatę złożysz u opiekuna.</Note>
          )}

          {a.limit && (
            <section className="corpSection">
              <div className="acctCard acctLimit">
                <div className="acctLimit__top">
                  <span className="acctLimit__text">
                    <span className="acctLimit__title">{a.limit.title}</span>
                    <span className="acctLimit__sub">{a.limit.sub}</span>
                  </span>
                  <span className="acctLimit__text is-right">
                    <span className="acctLimit__value">{a.limit.value}</span>
                    <span className="acctLimit__sub">{a.limit.left}</span>
                  </span>
                </div>
                <span className="acctLimit__bar" role="progressbar" aria-valuenow={Math.round(a.limit.progress * 100)} aria-valuemin={0} aria-valuemax={100}>
                  <span style={{ width: `${Math.min(100, a.limit.progress * 100)}%` }} />
                </span>
              </div>
            </section>
          )}

          {a.opened && (
            <section className="corpSection">
              <div className="acctCard acctOpened">
                <h2 className="acctOpened__title">{a.opened.title}</h2>
                <p className="acctOpened__text">{a.opened.text}</p>
                <div className="acctOpened__actions">
                  {/* grafitowy „Wpłać” jest juz przy gotowce — tu zwykly przycisk */}
                  <button type="button" className="btn" onClick={() => onCash?.('wplata')}>
                    Wpłać
                  </button>
                  <button type="button" className="btn" onClick={onOferta}>
                    Zobacz ofertę
                  </button>
                </div>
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
                          <span className="acctPos__chev">{open && <ChevronRight size={16} />}</span>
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
          <section className="corpSection">
            <div className="corpSection__head">
              <h2 className="sectionTitle">Transakcje</h2>
              <span className="acctTabsPills">
                <Pills items={V10_TX_TABS} value={tab} onChange={setTab} />
              </span>
            </div>
            {/* Filtry nad tabela, poza karta — jak w sekcjach obligacji. */}
            <div className="acctFilters acctFilters--bare">
              {/* Nr 12/13: zakladki transakcji jako dropdown po lewej zamiast przelacznika. */}
              <span className="acctTabsDrop">
                <DropdownV10 label="Rodzaj transakcji" options={[...V10_TX_TABS]} value={tab} onChange={setTab} />
              </span>
              <Select label="2026" />
              <Select label="Wszystkie typy" />
              <SearchInput value={query} onChange={setQuery} placeholder="Szukaj instrumentu" />
            </div>
            <div className="corpCard corpShell">
              <div className="corpShell__inner">
                <div className="opsTable">
                  <div className="opsRow opsRow--head acctTx">
                    <span>Data</span>
                    <span>Typ transakcji</span>
                    <span>Instrument</span>
                    <span className="is-num">Kwota</span>
                    <span className="is-num">Status</span>
                  </div>
                  {(wiecej ? rows : rows.slice(0, NA_STRONE)).map((t) => (
                    <div className="opsRow acctTx" key={t.date + t.instrument}>
                      <span>{t.date}</span>
                      <OpType type={t.type} negative={!t.inflow} />
                      <span className="acctTx__instrument opsRow__name">{t.instrument}</span>
                      <span className={`is-num ${t.inflow ? 'is-positive' : ''}`}>{t.amount}</span>
                      <span className="is-num opsRow__status">
                        <OpStatus status={t.status} />
                      </span>
                    </div>
                  ))}
                  {rows.length === 0 && (
                    <p className="acctEmpty">Brak transakcji dla wybranych filtrów w 2026.</p>
                  )}
                </div>
                {rows.length > NA_STRONE && <LoadMore remaining={rows.length - NA_STRONE} expanded={wiecej} onToggle={() => setWiecej((v) => !v)} />}
              </div>
              <div className="corpShell__foot">
                <div className="corpSection__foot corpShell__row">
                  <span className="corpNote">
                    {wiecej ? rows.length : Math.min(rows.length, NA_STRONE)} z {a.transactions.length} transakcji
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
