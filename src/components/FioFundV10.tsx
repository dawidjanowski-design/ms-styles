/* Ekran funduszu FIO (nr 13). Wejscie z wiersza funduszu w Strukturze portfela na ekranie FIO.
   Uklad jak karta emitenta w obligacjach (IssuerV10): okruszki, naglowek, karta wartosci
   i sekcje zawezone do jednego funduszu. Rozmowa z T. Milkosiem 28.12.2026: klient ma widziec,
   kiedy i po jakiej cenie kupil, numer zlecenia i dane samego produktu. */

import { useState } from 'react';
import { Amount } from './ui';
import { Breadcrumbs } from './Breadcrumbs';
import { ZlecenieFioOkno, ZlecenieMenu } from './FioV10';
import { zl } from './kwota';
import { FIO_FUNDS, FIO_ORDERS, FIO_PRICE_DATE, FIO_KURS, fioUnits, fioValue, fioWaluta, type FioFund } from '../data/fioV10';
import { FIO_DETAIL, fioKoszt } from '../data/fioFundDetail';

const TITLE_FIO = 'Fundusze Inwestycyjne Otwarte';
const wartoscFio = FIO_FUNDS.reduce((a, f) => a + fioValue(f), 0);
const jedn = (v: number) => `${v.toFixed(3).replace('.', ',').replace(/\B(?=(\d{3})+(?!\d))/g, ' ')} j.`;
const znak = (v: number) => (v > 0 ? '+' : v < 0 ? '−' : '');
const pct1 = (v: number) => `${v.toFixed(1).replace('.', ',')}%`;

/* Kwoty w walucie funduszu: dane w PLN, fundusz dolarowy przeliczany kursem z dnia wyceny. */
export const kwotaFunduszu = (f: FioFund) => {
  const w = fioWaluta(f);
  const k = FIO_KURS[w];
  return {
    kw: (v: number) => `${zl(v / k)} ${w}`,
    kwZnak: (v: number) => `${znak(v)}${zl(Math.abs(v) / k)} ${w}`,
  };
};

function Summary({ f }: { f: FioFund }) {
  const d = FIO_DETAIL[f.id];
  const { kw, kwZnak } = kwotaFunduszu(f);
  const wartosc = fioValue(f);
  const koszt = fioKoszt(d);
  const wynik = wartosc - koszt;
  const jednostki = fioUnits(f);
  const [calosc, dec] = kw(wartosc).split(',');
  const zlecenia = FIO_ORDERS.filter((o) => o.fund === f.name).length;
  const stats = [
    { label: 'Wpłacone', value: kw(koszt), sub: 'koszt nabycia jednostek' },
    { label: 'Wynik od zakupu', value: kwZnak(wynik), sub: `${znak(wynik)}${pct1(Math.abs((wynik / koszt) * 100))} od wpłat` },
    { label: 'Średnia cena nabycia', value: kw(koszt / jednostki), sub: 'za jednostkę' },
    { label: 'Wycena jednostki', value: kw(f.price), sub: `z ${FIO_PRICE_DATE}` },
  ];
  if (f.dywidendy) {
    const suma = f.dywidendy.wyplacone.reduce((a, x) => a + x.kwota, 0);
    stats.push({ label: 'Dywidendy 12M', value: kwZnak(suma), sub: f.dywidendy.najblizsza ? `najbliższa ${f.dywidendy.najblizsza}` : 'wypłacone na rachunek' });
  }
  return (
    <section className="resultCard">
      <div className="resultCard__lead">
        <span className="resultCard__caption">Wartość bieżąca</span>
        <div className="resultCard__amountRow">
          <Amount int={calosc} dec={`,${dec}`} className="resultCard__amount" />
        </div>
        <span className="resultCard__note resultCard__note--left">{pct1((wartosc / wartoscFio) * 100)} funduszy otwartych</span>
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
          Jednostki<strong>{jedn(jednostki)}</strong>
        </span>
        <span className="corpCounter">
          Rachunki<strong>{f.accounts.length}</strong>
        </span>
        <span className="corpCounter">
          Nabycia<strong>{d.nabycia.length}</strong>
        </span>
        <span className="corpCounter">
          Zlecenia w realizacji<strong>{zlecenia}</strong>
        </span>
      </div>
    </section>
  );
}

export function FioFundV10({ id, onBack, onOpenFio }: { id: string; onBack: () => void; onOpenFio: () => void }) {
  const f = FIO_FUNDS.find((x) => x.id === id) ?? FIO_FUNDS[0];
  const [okno, setOkno] = useState<'odkupienie' | 'nabycie' | null>(null);
  return (
    <div className="screenOuter fioFundScreen">
      <div className="screen">
        <div className="content content--airy">
          <Breadcrumbs
            items={[
              { label: 'Portfel', onClick: onBack },
              { label: 'Aktywa', onClick: onBack },
              { label: TITLE_FIO, onClick: onOpenFio },
              { label: f.name },
            ]}
          />
          <div className="corpHead">
            <div className="corpHead__text">
              <h1 className="corpHead__title">{f.name}</h1>
              <p className="corpHead__sub">
                {f.tfi} · {f.klasa} · SRI {f.sri} · {fioWaluta(f)}
              </p>
            </div>
            <div className="corpHead__scope">
              <ZlecenieMenu onPick={setOkno} />
            </div>
          </div>
          <Summary f={f} />
        </div>
      </div>
      {okno && <ZlecenieFioOkno typ={okno} fundId={f.id} onClose={() => setOkno(null)} onDone={() => undefined} />}
    </div>
  );
}
