/* Nr 10–13: wplata i wyplata gotowki — z wireframe'ow 1150:28 / 1150:180
   (wplata) i 1150:336 / 1150:505 (wyplata). Uklad z klockow, ktore juz sa:
   okruszki, naglowek ekranu z kwota po prawej, sekcje z tytulem nad karta,
   karty w skorupie z szara stopka, grafitowy przycisk glowny.
   Wplata to jeden ekran: wybor rachunku i od razu dane do przelewu (wireframe
   ma to w dwoch krokach). Wyplata konczy sie potwierdzeniem zlecenia. */

import { useMemo, useState } from 'react';
import { V10_ACCOUNT_GROUPS, type V10AccountGroup } from '../data/portfolio';
import { CLIENTS, clientGroups, hasScenario, type ClientId } from '../data/clientsV10';
import { Amount } from './ui';
import { Check, ChevronRight } from '../icons/Feather';

export type CashMode = 'wplata' | 'wyplata';

export type Konto = { id: string; name: string; number: string; free: number; limitLeft?: string };

/* Rachunek bankowy klienta zgloszony w umowie — jedyny cel wyplaty. */
const BANK = { name: 'mBank', number: '1140 0000 0000 0000 0000 4821' };

export const zl = (v: number) => {
  const r = Math.round(Math.abs(v) * 100);
  const int = String(Math.floor(r / 100)).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
  return `${v < 0 ? '−' : ''}${int},${String(r % 100).padStart(2, '0')}`;
};
export const parseZl = (t: string) => {
  const v = parseFloat(t.replace(/\s/g, '').replace(',', '.'));
  return Number.isFinite(v) ? v : 0;
};
/* Numer do wplat: wspolny prefiks domu maklerskiego + koncowka z numeru rachunku. */
const numerWplat = (nr: string) => {
  const d = nr.replace(/\D/g, '').slice(-6);
  return `11 1140 0000 0000 0000 ${d.slice(0, 4)} ${d.slice(4)}01`;
};

/* Rachunki, na ktore mozna wplacic / z ktorych mozna wyplacic — bez Asset
   Management (tam gotowka jest czescia strategii). */
export function konta(groups: V10AccountGroup[]): Konto[] {
  return groups
    .filter((g) => g.id !== 'am')
    .flatMap((g) =>
      g.accounts.map((a) => ({
        id: a.id,
        name: a.name,
        number: a.number,
        free: parseZl(a.positions.find((p) => p.asset === 'cash')?.value.replace(/\s*PLN$/, '') ?? '0'),
        limitLeft: a.limit?.left,
      }))
    );
}

export function CashFlowV10({
  mode,
  account,
  client,
  onBack,
  onMode,
}: {
  mode: CashMode;
  /** rachunek, z ktorego weszlismy (karta rachunku) — wybrany na starcie */
  account?: string;
  client: ClientId;
  onBack: () => void;
  onMode: (m: CashMode) => void;
}) {
  const lista = useMemo(() => konta(hasScenario(client) ? clientGroups(client) : V10_ACCOUNT_GROUPS), [client]);
  const klient = CLIENTS.find((c) => c.id === client)?.name ?? '';
  const start = lista.find((k) => k.id === account) ?? lista.find((k) => mode === 'wplata' || k.free > 0) ?? lista[0];
  const [wybrany, setWybrany] = useState(start?.id);
  /* po zleceniu wyplaty zostaje sama karta potwierdzenia — bez naglowka z kwota */
  const [gotowe, setGotowe] = useState(false);
  const k = lista.find((x) => x.id === wybrany) ?? lista[0];
  const razem = lista.reduce((a, x) => a + x.free, 0);
  const [rInt, rDec] = zl(razem).split(',');

  const tytul = mode === 'wplata' ? 'Wpłata gotówki' : 'Wypłata gotówki';

  return (
    <div className="screenOuter">
      <div className="screen">
        <div className="content content--airy">
          <nav className="crumbs" aria-label="Ścieżka nawigacji">
            <button type="button" className="crumbs__link" onClick={onBack}>
              Portfel
            </button>
            <ChevronRight size={13} className="crumbs__sep" />
            <span className="crumbs__current">{tytul}</span>
          </nav>

          {!gotowe && (
          <div className="corpHead">
            <div className="corpHead__text">
              <h1 className="corpHead__title">{tytul}</h1>
            </div>
            <div className="acctValue">
              <span className="acctValue__label">{mode === 'wplata' ? 'Wolna gotówka łącznie' : 'Dostępne łącznie'}</span>
              <Amount int={rInt} dec={`,${rDec} PLN`} className="acctValue__amount" />
            </div>
          </div>
          )}

          {k && mode === 'wplata' && (
            <Wplata lista={lista} k={k} wybierz={setWybrany} klient={klient} onBack={onBack} />
          )}
          {k && mode === 'wyplata' && (
            <Wyplata lista={lista} k={k} wybierz={setWybrany} onBack={onBack} onMode={onMode} onDone={setGotowe} />
          )}
        </div>
      </div>
    </div>
  );
}

/* ------------------------------ wybor rachunku ------------------------------ */

export function Rachunki({
  lista,
  k,
  wybierz,
  mode,
}: {
  lista: Konto[];
  k: Konto;
  wybierz: (id: string) => void;
  mode: CashMode;
}) {
  return (
    <div className="corpCard corpShell">
      <div className="corpShell__inner">
        <div className="cfAccts" role="radiogroup" aria-label="Rachunek">
          {lista.map((x) => {
            const pusto = mode === 'wyplata' && x.free <= 0;
            const on = x.id === k.id;
            return (
              <button
                type="button"
                role="radio"
                aria-checked={on}
                aria-disabled={pusto}
                key={x.id}
                className={`cfAcct ${on ? 'is-on' : ''} ${pusto ? 'is-off' : ''}`}
                onClick={() => !pusto && wybierz(x.id)}
              >
                <span className="cfAcct__dot" aria-hidden="true" />
                <span className="cfAcct__text">
                  <span className="cfAcct__name">
                    {x.name} · {x.number}
                  </span>
                  <span className="cfAcct__sub">
                    {mode === 'wplata' ? 'wolna gotówka' : 'dostępne'} {zl(x.free)} PLN
                    {mode === 'wplata' && x.limitLeft ? ` · limit wpłat: zostało ${x.limitLeft}` : ''}
                  </span>
                </span>
                {mode === 'wplata' && <span className="cfAcct__meta">numer do wpłat …{numerWplat(x.number).slice(-9)}</span>}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

/* ---------------------------------- wplata ---------------------------------- */

function Wplata({
  lista,
  k,
  wybierz,
  klient,
  onBack,
}: {
  lista: Konto[];
  k: Konto;
  wybierz: (id: string) => void;
  klient: string;
  onBack: () => void;
}) {
  const [skopiowane, setSkopiowane] = useState<string | null>(null);
  const dane = [
    { id: 'odbiorca', label: 'Odbiorca', value: 'Michael / Ström Dom Maklerski S.A.' },
    { id: 'numer', label: 'Numer rachunku do wpłat', value: numerWplat(k.number) },
    { id: 'tytul', label: 'Tytuł przelewu', value: `${k.number} ${klient}` },
  ];
  const kopiuj = (id: string, tekst: string) => {
    navigator.clipboard?.writeText(tekst).catch(() => undefined);
    setSkopiowane(id);
    window.setTimeout(() => setSkopiowane((s) => (s === id ? null : s)), 1600);
  };

  return (
    <>
      <section className="corpSection">
        <div className="corpSection__head">
          <h2 className="sectionTitle">Na który rachunek wpłacasz</h2>
        </div>
        <Rachunki lista={lista} k={k} wybierz={wybierz} mode="wplata" />
      </section>

      <section className="corpSection">
        <div className="corpSection__head">
          <h2 className="sectionTitle">Dane do przelewu</h2>
          <div className="corpSection__actions">
            <button
              type="button"
              className="btn btn--primary"
              onClick={() => kopiuj('wszystko', dane.map((d) => `${d.label}: ${d.value}`).join('\n'))}
            >
              {skopiowane === 'wszystko' ? 'Skopiowano' : 'Kopiuj wszystkie dane'}
            </button>
            <button type="button" className="btn" onClick={onBack}>
              Zamknij
            </button>
          </div>
        </div>
        <div className="corpCard corpShell">
          <div className="corpShell__inner">
            <div className="cfData">
              {dane.map((d) => (
                <div className="cfData__row" key={d.id}>
                  <span className="cfData__label">{d.label}</span>
                  <span className="cfData__value">{d.value}</span>
                  <button type="button" className="cfCopy" onClick={() => kopiuj(d.id, d.value)}>
                    {skopiowane === d.id ? (
                      <>
                        <Check size={14} /> Skopiowano
                      </>
                    ) : (
                      'Kopiuj'
                    )}
                  </button>
                </div>
              ))}
            </div>
          </div>
          <div className="corpShell__foot">
            <div className="corpShell__row cfFoot">
              <span className="corpNote">
                Przelew zwykły z Twojego banku. Każdy rachunek ma inny numer do wpłat — przelew na numer innego rachunku
                wróci do nadawcy. Środki księgujemy zwykle tego samego dnia roboczego.
              </span>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

/* ---------------------------------- wyplata --------------------------------- */

function Wyplata({
  lista,
  k,
  wybierz,
  onBack,
  onMode,
  onDone,
}: {
  lista: Konto[];
  k: Konto;
  wybierz: (id: string) => void;
  onBack: () => void;
  onMode: (m: CashMode) => void;
  onDone: (v: boolean) => void;
}) {
  const [kwota, setKwota] = useState('');
  const [zlecone, setZlecone] = useState<{ kwota: number; konto: Konto } | null>(null);
  const v = parseZl(kwota);
  const zaDuzo = v > k.free;
  /* przy przekroczeniu podpowiadamy rachunek, na ktorym kwota sie miesci */
  const inny = zaDuzo ? lista.find((x) => x.id !== k.id && x.free >= v) : undefined;
  const ok = v > 0 && !zaDuzo;
  const szybkie = [10000, 25000].filter((x) => x < k.free);

  if (zlecone) {
    return (
      <Potwierdzenie
        title="Zlecenie wypłaty przyjęte"
        sub={`${zl(zlecone.kwota)} PLN trafi na rachunek ${BANK.name} …${BANK.number.slice(-4)} w ciągu 2 dni roboczych.`}
        rows={[
          ['Z rachunku', `${zlecone.konto.name} · ${zlecone.konto.number}`],
          ['Na rachunek', `${BANK.name} …${BANK.number.slice(-4)}`],
          ['Kwota', `${zl(zlecone.kwota)} PLN`],
          ['Status', 'Przyjęte do realizacji'],
        ]}
        secondary={{
          label: 'Nowa wypłata',
          onClick: () => {
            setZlecone(null);
            onDone(false);
            setKwota('');
            onMode('wyplata');
          },
        }}
        primary={{ label: 'Wróć do portfela', onClick: onBack }}
      />
    );
  }

  return (
    <>
      <section className="corpSection">
        <div className="corpSection__head">
          <h2 className="sectionTitle">Z rachunku</h2>
        </div>
        <Rachunki lista={lista} k={k} wybierz={wybierz} mode="wyplata" />
      </section>

      <section className="corpSection">
        <div className="corpSection__head">
          <h2 className="sectionTitle">Kwota i rachunek bankowy</h2>
        </div>
        <div className="corpCard corpShell">
          <div className="corpShell__inner">
            <div className="cfForm">
              <div className="cfField">
                <span className="cfField__label">Na rachunek bankowy</span>
                <div className="cfStatic">
                  <span className="cfAcct__name">
                    {BANK.name} · {BANK.number}
                  </span>
                  <span className="cfAcct__sub">rachunek zgłoszony w umowie · zmienisz go w ustawieniach konta</span>
                </div>
              </div>

              <label className="cfField">
                <span className="cfField__label">Kwota</span>
                <span className={`cfInput ${zaDuzo ? 'is-error' : ''}`}>
                  <input
                    inputMode="decimal"
                    placeholder="0,00"
                    value={kwota}
                    onChange={(e) => setKwota(e.target.value.replace(/[^\d\s,.]/g, ''))}
                    onBlur={() => v > 0 && setKwota(zl(v))}
                    aria-invalid={zaDuzo}
                  />
                  <span className="cfInput__cur">PLN</span>
                </span>
                {zaDuzo && (
                  <span className="cfError" role="alert">
                    Na rachunku {k.name} jest {zl(k.free)} PLN. Zmniejsz kwotę
                    {inny ? (
                      <>
                        {' '}
                        albo{' '}
                        <button type="button" className="cfLink" onClick={() => wybierz(inny.id)}>
                          wypłać z rachunku {inny.name}
                        </button>{' '}
                        — masz tam {zl(inny.free)} PLN.
                      </>
                    ) : (
                      '.'
                    )}
                  </span>
                )}
              </label>
              <div className="cfChips">
                <button type="button" className="cfChip" onClick={() => setKwota(zl(k.free))}>
                  Cała dostępna kwota — {zl(k.free)}
                </button>
                {szybkie.map((x) => (
                  <button type="button" className="cfChip" key={x} onClick={() => setKwota(zl(x))}>
                    {zl(x).replace(',00', '')}
                  </button>
                ))}
              </div>
            </div>
          </div>
          <div className="corpShell__foot">
            <div className="cfSummary">
              <div className="cfSummary__row">
                <span>Po wypłacie — {k.name}</span>
                <span>{ok ? `${zl(k.free - v)} PLN` : '—'}</span>
              </div>
              <div className="cfSummary__row">
                <span>Termin realizacji</span>
                <span>do 2 dni roboczych</span>
              </div>
              <div className="cfSummary__row">
                <span>Prowizja</span>
                <span>0,00 PLN</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <div className="cfActions">
        <button
          type="button"
          className="btn btn--primary"
          aria-disabled={!ok}
          onClick={() => {
            if (!ok) return;
            setZlecone({ kwota: v, konto: k });
            onDone(true);
          }}
        >
          Wypłać{ok ? ` ${zl(v)} PLN` : ''}
        </button>
        <button type="button" className="btn" onClick={onBack}>
          Anuluj
        </button>
      </div>
    </>
  );
}

/* Ekran potwierdzenia zlecenia: waska karta na srodku — ikona, tytul, krotkie
   podsumowanie i dwa przyciski (glowny po prawej). Uzywany przez wyplate
   gotowki i zapis w Ofercie. */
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
