/* Ekran funduszu FIO (nr 13). Wejscie z wiersza funduszu w Strukturze portfela na ekranie FIO.
   Uklad jak karta emitenta w obligacjach (IssuerV10): okruszki, naglowek, karta wartosci
   i sekcje zawezone do jednego funduszu. Rozmowa z T. Milkosiem 28.12.2026: klient ma widziec,
   kiedy i po jakiej cenie kupil, numer zlecenia i dane samego produktu. */

import { useEffect, useMemo, useRef, useState } from 'react';
import { useMenuAlign } from './menuAlign';
import { Amount, Pills, RollText } from './ui';
import { FlowChartV10, dd, type FlowOp, type FlowPkt } from './FlowChartV10';
import { ChevronDown, Download } from '../icons/Feather';
import { Breadcrumbs } from './Breadcrumbs';
import { OpStatus, OpType } from './OpsBitsV10';
import { ZlecenieFioOkno, ZlecenieMenu } from './FioV10';
import { zl } from './kwota';
import { FIO_FUNDS, FIO_OPS, FIO_ORDERS, FIO_PRICE_DATE, FIO_KURS, type FioOrder, fioUnits, fioValue, fioWaluta, type FioFund } from '../data/fioV10';
import { FIO_DETAIL, FIO_MIESIACE, fioKoszt } from '../data/fioFundDetail';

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

/* ------------------------- wycena jednostki z momentami zakupu ------------------------- */

const RZYM = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII'];
const naDate = (m: string) => {
  const [mc, rok] = m.split(' ');
  return new Date(Number(rok), RZYM.indexOf(mc), 1);
};
const zDaty = (d: string) => {
  const [dzien, mc, rok] = d.split('.').map(Number);
  return new Date(rok, mc - 1, dzien);
};
/* Wartosc kontra wplacone — wspolny wykres wplywow (FlowChartV10) jak w strategii AM, bez rzedu
   liczb (sa w karcie wartosci powyzej), z przyblizeniem zakresu. Znaczniki „+” to nabycia. */
const OKRESY = ['6M', 'YTD', '1R', 'Od początku', 'Inne'] as const;
const MIES = ['sty', 'lut', 'mar', 'kwi', 'maj', 'cze', 'lip', 'sie', 'wrz', 'paź', 'lis', 'gru'];
type OkresId = (typeof OKRESY)[number];
const KONIEC = zDaty(FIO_PRICE_DATE);

function FundFlow({ f, onOpenOp }: { f: FioFund; onOpenOp: (nr: string) => void }) {
  const det = FIO_DETAIL[f.id];
  const { kw, kwZnak } = kwotaFunduszu(f);
  const k = FIO_KURS[fioWaluta(f)];
  /* Punkty tylko w dni wyceny, ktore znamy: koniec kazdego miesiaca (wycena z danych) i dzien
     wyceny kazdego nabycia (cena zakupu). Przed nabyciem punkt z tego samego dnia z jednostkami
     sprzed zakupu — linia wartosci skacze pionowo razem z wplaconymi. Dywidendy do wyniku w dymku. */
  const wszystko: (FlowPkt & { cena: number; units: number; div: number })[] = useMemo(() => {
    const skala = fioValue(f) / (fioUnits(f) * f.price);
    const zakupy = det.nabycia.map((x) => ({ d: zDaty(x.wycena), cena: x.price, n: x }));
    const konce = FIO_MIESIACE.map((m, i) => {
      const x = naDate(m);
      const d = i === FIO_MIESIACE.length - 1 ? KONIEC : new Date(x.getFullYear(), x.getMonth() + 1, 0);
      return { d, cena: i === FIO_MIESIACE.length - 1 ? f.price : det.ceny[i] };
    }).filter((q) => q.d >= zakupy[0].d);
    const stan = (d: Date, wlacznie: boolean) => {
      const kup = det.nabycia.filter((x) => (wlacznie ? zDaty(x.wycena) <= d : zDaty(x.wycena) < d));
      return {
        units: kup.reduce((t, x) => t + x.units, 0),
        kap: Math.round(kup.reduce((t, x) => t + x.units * x.price, 0) * 100) / 100,
        div: (f.dywidendy?.wyplacone ?? []).filter((w) => zDaty(w.date) <= d).reduce((t, w) => t + w.kwota, 0),
      };
    };
    const pkt = (d: Date, cena: number, wlacznie: boolean) => {
      const st = stan(d, wlacznie);
      return { d, cena, ...st, val: Math.round(st.units * cena * skala * 100) / 100 };
    };
    return [
      ...zakupy.flatMap((z, i) => (i === 0 ? [pkt(z.d, z.cena, true)] : [pkt(z.d, z.cena, false), pkt(z.d, z.cena, true)])),
      ...konce.filter((q) => !zakupy.some((z) => z.d.getTime() === q.d.getTime())).map((q) => pkt(q.d, q.cena, true)),
    ].sort((p1, p2) => p1.d.getTime() - p2.d.getTime() || p1.kap - p2.kap);
  }, [f, det]);
  const [okres, setOkres] = useState<OkresId>('Od początku');
  const [inne, setInne] = useState<[number, number] | null>(null);
  const [a, b] = useMemo((): [number, number] => {
    const last = wszystko.length - 1;
    if (okres === 'Inne' && inne) return inne;
    if (okres === 'Od początku' || okres === 'Inne') return [0, last];
    const od = new Date(KONIEC);
    if (okres === '6M') od.setMonth(od.getMonth() - 6);
    if (okres === '1R') od.setFullYear(od.getFullYear() - 1);
    const start = okres === 'YTD' ? new Date(KONIEC.getFullYear(), 0, 1) : od;
    return [Math.max(0, wszystko.findIndex((q) => q.d >= start)), last];
  }, [wszystko, okres, inne]);
  const pts = wszystko.slice(a, b + 1);
  const ops: FlowOp[] = det.nabycia
    .map((x) => ({
      i: pts.map((q) => q.d.getTime()).lastIndexOf(zDaty(x.wycena).getTime()),
      date: x.wycena,
      label: `Nabycie ${jedn(x.units)} po ${kw(x.price)} · ${x.account}`,
      sub: `Zlecenie ${x.nr}`,
      value: x.units * x.price,
      onClick: () => onOpenOp(x.nr),
    }))
    .filter((o) => o.i >= 0 && (o.i > 0 || a === 0));
  const tys = (v: number) => (v / k >= 1000 ? `${Math.round(v / k / 1000)} tys.` : zl(v / k));

  return (
    <section className="corpSection">
      <div className="corpSection__head">
        <div className="corpSection__text">
          <h2 className="sectionTitle">Twoje środki w okresie</h2>
          <p className="corpHead__sub">
            {dd(pts[0].d)} – {dd(pts[pts.length - 1].d)}
          </p>
        </div>
        <div className="corpSection__actions">
          <Pills
            items={OKRESY}
            value={okres}
            onChange={(v) => {
              const o = v as OkresId;
              if (o === 'Inne' && !inne) setInne([Math.max(0, wszystko.length - 7), wszystko.length - 1]);
              setOkres(o);
            }}
          />
        </div>
      </div>
      <FlowChartV10
        pts={pts}
        ops={ops}
        kw={kw}
        kwZnak={kwZnak}
        tick={tys}
        steps={[1000, 2000, 5000, 10000, 20000, 25000, 50000, 100000]}
        animKey={`${a}-${b}`}
        gradientId="fundCapFill"
        czas
        xLabel={(d) => `${MIES[d.getMonth()]} ${String(d.getFullYear()).slice(2)}`}
        head={(i, kursor) => {
          const q = pts[i];
          const wyn = q.val + q.div - q.kap;
          const L = (t: string) => (kursor ? t : <RollText text={t} />);
          return (
            <>
              <div className="amCap__stat">
                <span className="amStat__label">Wycena jednostki {kursor ? `na ${dd(q.d)}` : 'dziś'}</span>
                <span className="amCap__num">{L(kw(q.cena))}</span>
              </div>
              <div className="amCap__stat">
                <span className="amStat__label">
                  <i className="amCap__key amCap__key--val" />
                  Wartość
                </span>
                <span className="amCap__num">{L(kw(q.val))}</span>
              </div>
              <div className="amCap__stat">
                <span className="amStat__label">
                  <i className={`amCap__key amCap__key--area ${wyn < 0 ? 'is-neg' : ''}`} />
                  Wynik od zakupu
                </span>
                <span className={`amCap__num ${wyn >= 0 ? 'otTone--pos' : 'otTone--neg'}`}>
                  {L(`${znak(wyn)}${pct1(Math.abs((wyn / q.kap) * 100))} · ${kwZnak(wyn)}`)}
                </span>
              </div>
              <span className="amCap__hint">{q.div > 0 ? `w tym dywidendy ${kwZnak(q.div)}` : ' '}</span>
            </>
          );
        }}
        onZoom={(za, zb) => {
          setInne([a + za, a + zb]);
          setOkres('Inne');
        }}
      />
    </section>
  );
}

/* ------------------------------ rejestry i nabycia ------------------------------ */

function Rejestry({ f }: { f: FioFund }) {
  const d = FIO_DETAIL[f.id];
  const { kw, kwZnak } = kwotaFunduszu(f);
  const [otwarte, setOtwarte] = useState<string[]>(f.accounts.length === 1 ? [f.accounts[0].name] : []);
  const proc = (wyn: number, koszt: number) => `${znak(wyn)}${pct1(Math.abs((wyn / koszt) * 100))}`;
  const wartosc = fioValue(f);
  const koszt = fioKoszt(d);
  return (
    <section className="corpSection">
      <div className="corpSection__head">
        <div className="corpSection__text">
          <h2 className="sectionTitle">Rejestry i nabycia</h2>
        </div>
      </div>
      <div className="corpCard corpShell fioGrp fundReg">
        <div className="corpShell__inner">
          <div className="fioGrp__row fioGrp__row--head">
            <span className="table__th">Rachunek / nabycie</span>
            <span className="table__th is-right">Data wyceny</span>
            <span className="table__th is-right">Jednostki</span>
            <span className="table__th is-right">Cena nabycia</span>
            <span className="table__th is-right">Wartość bieżąca</span>
            <span className="table__th is-right">Wynik od zakupu</span>
            <span />
          </div>
          {f.accounts.map((r) => {
            const nab = d.nabycia.filter((n) => n.account === r.name);
            const k = fioKoszt(d, r.name);
            const open = otwarte.includes(r.name);
            return (
              <div className={`fioGrp__group${open ? ' is-open' : ''}`} key={r.name}>
                <button
                  type="button"
                  className="fioGrp__row fioGrp__row--class"
                  aria-expanded={open}
                  onClick={() => setOtwarte((o) => (o.includes(r.name) ? o.filter((x) => x !== r.name) : [...o, r.name]))}
                >
                  <span className="fioGrp__title">
                    <span className="fioGrp__name">{r.name}</span>
                    <span className="fioGrp__sub">
                      {nab.length} {nab.length === 1 ? 'nabycie' : 'nabycia'} · od {nab[0]?.wycena}
                    </span>
                  </span>
                  <span className="fioGrp__cell" />
                  <span className="fioGrp__cell">{jedn(r.units)}</span>
                  <span className="fioGrp__cell">{kw(k / r.units)}</span>
                  <span className="fioGrp__meta">{`${nab.length} ${nab.length === 1 ? 'nabycie' : 'nabycia'} · ${jedn(r.units)}`}</span>
                  <span className="fioGrp__val">{kw(r.value)}</span>
                  <span className="fioGrp__res">
                    {proc(r.value - k, k)}
                    <span className="fioGrp__sub">{kwZnak(r.value - k)}</span>
                  </span>
                  <span className="fioGrp__chev" aria-hidden="true">
                    <ChevronDown size={16} />
                  </span>
                </button>
                {open &&
                  nab.map((n) => {
                    const kn = n.units * n.price;
                    const wn = n.units * f.price;
                    return (
                      <div className="fioGrp__row fioGrp__row--fund" key={n.nr}>
                        <span className="fioGrp__title">
                          <span className="fioGrp__fund">Nabycie {n.date}</span>
                          <span className="fioGrp__sub">Zlecenie {n.nr}</span>
                        </span>
                        <span className="fioGrp__cell">{n.wycena}</span>
                        <span className="fioGrp__cell">{jedn(n.units)}</span>
                        <span className="fioGrp__cell">{kw(n.price)}</span>
                        <span className="fioGrp__meta">{`${jedn(n.units)} po ${kw(n.price)}`}</span>
                        <span className="fioGrp__meta fioGrp__meta--2">{`Zlecenie ${n.nr} · wycena ${n.wycena}`}</span>
                        <span className="fioGrp__val">{kw(wn)}</span>
                        <span className="fioGrp__res">
                          {proc(wn - kn, kn)}
                          <span className="fioGrp__sub">{kwZnak(wn - kn)}</span>
                        </span>
                        <span />
                      </div>
                    );
                  })}
              </div>
            );
          })}
        </div>
        <div className="corpShell__foot">
          <div className="fioGrp__row fioGrp__row--sum">
            <span className="fioGrp__name">Razem</span>
            <span className="fioGrp__cell" />
            <span className="fioGrp__cell">{jedn(fioUnits(f))}</span>
            <span className="fioGrp__cell">{kw(koszt / fioUnits(f))}</span>
            <span className="fioGrp__meta">{`${jedn(fioUnits(f))} · śr. ${kw(koszt / fioUnits(f))}`}</span>
            <span className="fioGrp__val">{kw(wartosc)}</span>
            <span className="fioGrp__res">
              {proc(wartosc - koszt, koszt)}
              <span className="fioGrp__sub">{kwZnak(wartosc - koszt)}</span>
            </span>
            <span />
          </div>
        </div>
      </div>
    </section>
  );
}

/* ---------------------------------- o funduszu ---------------------------------- */

/* Dokumenty funduszu (KID, karta, prospekt…) pod jednym przyciskiem z lista, w naglowku sekcji. */
function DokumentyMenu({ dokumenty }: { dokumenty: string[] }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useMenuAlign(ref, open);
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
  return (
    <div className="acctFilter docsMenu" ref={ref}>
      <button type="button" className="btn" aria-haspopup="menu" aria-expanded={open} onClick={() => setOpen((o) => !o)}>
        <Download size={14} />
        Dokumenty
        <ChevronDown size={14} className="acctFilter__chev" />
      </button>
      {open && (
        <div className="acctFilter__menu dropV10 docsMenu__menu" role="menu" aria-label="Dokumenty funduszu">
          {dokumenty.map((d) => (
            <button type="button" role="menuitem" key={d} className="dropV10__item" onClick={() => setOpen(false)}>
              <Download size={14} />
              {d}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

function OFunduszu({ f }: { f: FioFund }) {
  const p = FIO_DETAIL[f.id].produkt;
  const proc = (v: number) => `${znak(v)}${pct1(Math.abs(v))}`;
  const fakty: [string, string][] = [
    ['TFI', f.tfi],
    ['Subfundusz w', f.umbrella],
    ['Ryzyko (SRI)', `${f.sri} / 7`],
    ['Opłata za zarządzanie', p.oplata],
    ['Minimalna wpłata', p.minWplata],
    ['Wycena jednostek', p.wycenaCzestosc],
    ['Działa od', p.start],
  ];
  return (
    <section className="corpSection">
      <div className="corpSection__head">
        <div className="corpSection__text">
          <h2 className="sectionTitle">O funduszu</h2>
        </div>
        <div className="corpSection__actions">
          <DokumentyMenu dokumenty={p.dokumenty} />
        </div>
      </div>
      <div className="corpCard">
        <div className="fundInfo">
        <div className="fundInfo__main">
          <div className="fundInfo__block">
            <span className="fundInfo__label">Polityka inwestycyjna</span>
            <p className="fundInfo__text">{p.polityka}</p>
          </div>
          <dl className="fundInfo__facts">
            {fakty.map(([l, v]) => (
              <div className="fundInfo__fact" key={l}>
                <dt>{l}</dt>
                <dd>{v}</dd>
              </div>
            ))}
          </dl>
        </div>
        <div className="fundInfo__side">
          <div className="fundInfo__returns">
            <div className="fundInfo__rRow fundInfo__rRow--head">
              <span className="table__th">Stopa zwrotu</span>
              <span className="table__th is-right">Fundusz</span>
              <span className="table__th is-right">Benchmark</span>
            </div>
            {p.stopy.map((r) => (
              <div className="fundInfo__rRow" key={r.okres}>
                <span>{r.okres}</span>
                <span className="is-right fundInfo__strong">{proc(r.fundusz)}</span>
                <span className="is-right">{proc(r.benchmark)}</span>
              </div>
            ))}
            <span className="fundInfo__bm">Benchmark: {p.benchmark}</span>
          </div>
        </div>
        </div>
      </div>
    </section>
  );
}

/* ------------------------- zlecenia w realizacji i historia ------------------------- */

type Wiersz = { id: string; date: string; type: string; detail: string; account: string; amount: string; negative?: boolean; nr?: string; status: string; sort: string };
const klucz = (d: string) => d.split('.').reverse().join('');

function Zlecenia({ f, nowe }: { f: FioFund; nowe: FioOrder[] }) {
  const lista = [...nowe, ...FIO_ORDERS].filter((o) => o.fund === f.name);
  if (lista.length === 0) return null;
  return (
    <section className="corpSection">
      <div className="corpSection__head">
        <div className="corpSection__text">
          <h2 className="sectionTitle">Zlecenia w realizacji</h2>
        </div>
      </div>
      <div className="corpCard corpShell">
        <div className="corpShell__inner">
          <div className="opsTable">
            <div className="opsRow opsRow--head">
              <span>Data</span>
              <span>Typ zlecenia</span>
              <span>Rachunek</span>
              <span className="is-num">Kwota</span>
              <span className="is-num">Status</span>
            </div>
            {lista.map((o) => (
              <div className="opsRow" key={o.id}>
                <span>{o.date}</span>
                <OpType type={o.type} negative={o.amount.startsWith('−')} />
                <span>{o.account}</span>
                <span className="is-num">{o.amount}</span>
                <span className="is-num opsRow__status">
                  <OpStatus status={o.status} />
                </span>
              </div>
            ))}
          </div>
        </div>
        <div className="corpShell__foot">
          <div className="corpSection__foot corpShell__row">
            <span className="corpNote">Jednostki przydzielimy po najbliższym dniu wyceny</span>
          </div>
        </div>
      </div>
    </section>
  );
}

function Historia({ f }: { f: FioFund }) {
  const d = FIO_DETAIL[f.id];
  const { kw } = kwotaFunduszu(f);
  const wiersze: Wiersz[] = [
    ...d.nabycia.map((n) => ({
      id: n.nr,
      date: n.date,
      type: 'Nabycie jednostek',
      detail: `${jedn(n.units)} po ${kw(n.price)} · wycena ${n.wycena}`,
      account: n.account,
      amount: `−${kw(n.units * n.price)}`,
      negative: true,
      nr: n.nr,
      status: 'Rozliczone',
      sort: klucz(n.date),
    })),
    ...FIO_OPS.filter((o) => o.instrument.startsWith(f.name) && o.type !== 'Nabycie jednostek').map((o) => ({
      id: o.id,
      date: o.date,
      type: o.type,
      detail: o.type === 'Wypłata dywidendy' ? 'wypłata na rachunek' : 'jednostki po najbliższym dniu wyceny',
      account: o.account,
      amount: o.amount,
      negative: o.negative,
      status: o.status,
      sort: klucz(o.date),
    })),
  ].sort((a, b) => b.sort.localeCompare(a.sort));
  return (
    <section className="corpSection">
      <div className="corpSection__head">
        <div className="corpSection__text">
          <h2 className="sectionTitle">Historia operacji</h2>
        </div>
        <div className="corpSection__actions">
          <button type="button" className="btn">
            <Download size={14} />
            Eksport XLS
          </button>
        </div>
      </div>
      <div className="corpCard corpShell">
        <div className="corpShell__inner">
          <div className="opsTable fundOps">
            <div className="opsRow opsRow--head">
              <span>Data zlecenia</span>
              <span>Typ operacji</span>
              <span>Szczegóły</span>
              <span className="is-num">Kwota</span>
              <span className="is-num">Numer zlecenia</span>
              <span className="is-num">Status</span>
            </div>
            {wiersze.map((o) => (
              <div className="opsRow" key={o.id} id={o.nr ? `op-${o.nr}` : undefined}>
                <span>{o.date}</span>
                <OpType type={o.type} negative={o.negative} />
                <span className="opsRow__name">
                  {o.detail}
                  <span className="opsRow__sub">{o.account}</span>
                </span>
                <span className={`is-num ${o.negative ? '' : 'is-positive'}`}>{o.amount}</span>
                <span className="is-num opsRow__muted">{o.nr ?? '—'}</span>
                <span className="is-num opsRow__status">
                  <OpStatus status={o.status} />
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

export function FioFundV10({ id, onBack, onOpenFio }: { id: string; onBack: () => void; onOpenFio: () => void }) {
  const f = FIO_FUNDS.find((x) => x.id === id) ?? FIO_FUNDS[0];
  const [okno, setOkno] = useState<'odkupienie' | 'nabycie' | null>(null);
  const [nowe, setNowe] = useState<FioOrder[]>([]);
  return (
    <div className="screenOuter fioScreen fioFundScreen">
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
          <FundFlow f={f} onOpenOp={(nr) => document.getElementById(`op-${nr}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' })} />
          <Rejestry f={f} />
          <Zlecenia f={f} nowe={nowe} />
          <OFunduszu f={f} />
          <Historia f={f} />
        </div>
      </div>
      {okno && <ZlecenieFioOkno typ={okno} fundId={f.id} onClose={() => setOkno(null)} onDone={(o) => setNowe((z) => [o, ...z])} />}
    </div>
  );
}
