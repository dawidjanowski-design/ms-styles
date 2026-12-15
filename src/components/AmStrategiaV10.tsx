/* Nr 10–13: karta strategii Asset Management — wireframe AM02 (623:195),
   dodanie srodkow AMD1–AMD5 (1069:*) i wyplata WD1–WD5 (1073:*) jako okna
   w tym samym ukladzie co „Informacja dla inwestora” w Ofercie. */

import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { AM_STRATEGIA as S } from '../data/amV10';
import { V10_ACCOUNT_GROUPS } from '../data/portfolio';
import { konta, parseZl, zl, type Konto } from './CashFlowV10';
import { Amount, Pills } from './ui';
import { Check, ChevronRight, X } from '../icons/Feather';

const pln = (v: number) => `${zl(v)} PLN`;
const pct = (v: number, d = 1) => `${v.toFixed(d).replace('.', ',')}%`;
const OKRESY = ['1M', '3M', '6M', 'YTD', '1R', '3L'] as const;
const BANK = { name: 'mBank', number: '1140 0000 0000 0000 0000 4821' };

/* Kurs strategii i benchmarku — szereg odtwarzalny z ziarna okresu,
   konczy sie na wyniku strategii za YTD. Tylko ksztalt, bez osi wartosci. */
function szereg(seed: number, n: number, koniec: number, szum: number) {
  let s = seed;
  const los = () => ((s = (s * 9301 + 49297) % 233280) / 233280 - 0.5) * szum;
  const out: number[] = [];
  for (let i = 0; i < n; i++) out.push((koniec * i) / (n - 1) + los());
  out[n - 1] = koniec;
  return out;
}

function Wykres({ okres }: { okres: string }) {
  const i = OKRESY.indexOf(okres as (typeof OKRESY)[number]);
  const skala = [0.4, 1.2, 2.4, 1, 5.6, 14][i] ?? 1;
  const st = szereg(17 + i, 48, S.ytd * skala, 1.1);
  const bm = szereg(91 + i, 48, S.ytd * skala * 0.82, 0.8);
  const all = [...st, ...bm];
  const min = Math.min(...all);
  const max = Math.max(...all);
  const W = 1000;
  const H = 200;
  const pts = (a: number[]) => a.map((v, k) => `${((k / (a.length - 1)) * W).toFixed(1)},${(H - ((v - min) / (max - min || 1)) * (H - 16) - 8).toFixed(1)}`).join(' ');
  return (
    <svg className="amChart" viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" aria-hidden="true">
      <line x1="0" x2={W} y1={H - 1} y2={H - 1} className="amChart__axis" />
      <polyline points={pts(bm)} className="amChart__bm" />
      <polyline points={pts(st)} className="amChart__st" />
    </svg>
  );
}

export function AmStrategiaV10({ onBack }: { onBack: () => void }) {
  const [okres, setOkres] = useState('YTD');
  const [okno, setOkno] = useState<'dodaj' | 'wyplac' | null>(null);
  const lista = useMemo(() => konta(V10_ACCOUNT_GROUPS).filter((k) => k.id === 'glowny' || k.id === 'oki' || k.id === 'emisje'), []);
  const zmiana = S.wplata.value + S.wynik;
  const udzWpl = (S.wplata.value / zmiana) * 100;
  const maxWyplata = Math.max(0, S.value - S.minWartosc);
  const oplatyRazem = S.oplaty.zarzadzanie.value + S.oplaty.sukces.value;
  const [vInt, vDec] = zl(S.value).split(',');

  return (
    <div className="screenOuter">
      <div className="screen">
        <div className="content content--airy">
          <nav className="crumbs" aria-label="Ścieżka nawigacji">
            <button type="button" className="crumbs__link" onClick={onBack}>
              Portfel
            </button>
            <ChevronRight size={13} className="crumbs__sep" />
            <button type="button" className="crumbs__link" onClick={onBack}>
              Asset Management
            </button>
            <ChevronRight size={13} className="crumbs__sep" />
            <span className="crumbs__current">{S.name}</span>
          </nav>

          <div className="corpHead">
            <div className="corpHead__text">
              <h1 className="corpHead__title">{S.name}</h1>
              <p className="corpHead__sub">
                Zarządzanie aktywami · {S.number} · otwarta {S.opened}
              </p>
            </div>
            <div className="acctValue">
              <span className="acctValue__label">Wartość strategii</span>
              <Amount int={vInt} dec={`,${vDec} PLN`} className="acctValue__amount" />
              <span className="amPill">+{pct(S.ytd, 2)} za YTD</span>
            </div>
          </div>

          {/* Kurs strategii */}
          <section className="corpSection">
            <div className="corpSection__head">
              <h2 className="sectionTitle">Kurs strategii</h2>
              <div className="corpSection__actions">
                <Pills items={OKRESY} value={okres} onChange={setOkres} />
              </div>
            </div>
            <div className="acctCard amCard">
              <Wykres okres={okres} />
              <div className="amLegend">
                <span>
                  <i className="amDot amDot--st" />
                  Strategia
                </span>
                <span>
                  <i className="amDot amDot--bm" />
                  Benchmark · {S.benchmark}
                </span>
              </div>
            </div>
          </section>

          {/* Twoje srodki w okresie + akcje */}
          <section className="corpSection">
            <div className="corpSection__head">
              <div className="corpSection__text">
                <h2 className="sectionTitle">Twoje środki w okresie</h2>
                <p className="corpHead__sub">01.01 – {S.end.date} · YTD</p>
              </div>
              <div className="corpSection__actions">
                <button type="button" className="btn btn--primary" onClick={() => setOkno('dodaj')}>
                  Dodaj środki
                </button>
                <button type="button" className="btn" onClick={() => setOkno('wyplac')}>
                  Wypłać środki
                </button>
              </div>
            </div>
            <div className="acctCard amCard">
              <div className="amFlow">
                <div className="amStat">
                  <span className="amStat__label">Stan początkowy</span>
                  <span className="amStat__value">{pln(S.start.value)}</span>
                  <span className="amStat__sub">{S.start.date}</span>
                </div>
                <span className="amFlow__arrow">→</span>
                <div className="amStat">
                  <span className="amStat__label">Zmiana w okresie</span>
                  <span className="amStat__value is-big">+{pln(zmiana)}</span>
                  <span className="amStat__sub">wpłaty + wynik</span>
                </div>
                <span className="amFlow__arrow">→</span>
                <div className="amStat">
                  <span className="amStat__label">Stan końcowy</span>
                  <span className="amStat__value">{pln(S.value)}</span>
                  <span className="amStat__sub">{S.end.date}</span>
                </div>
              </div>
              <div className="amSplit">
                <span className="amSplit__label">Z czego składa się ta zmiana</span>
                <div className="amSplit__bar">
                  <span className="amSplit__wpl" style={{ flexBasis: `${udzWpl}%` }}>
                    {pct(udzWpl)}
                  </span>
                  <span className="amSplit__wyn">{pct(100 - udzWpl)}</span>
                </div>
                <div className="amSplit__legend">
                  <span>
                    <i className="amDot amDot--wpl" />
                    Twoja wpłata <em>{pln(S.wplata.value)} · {S.wplata.date}</em>
                  </span>
                  <span>
                    <i className="amDot amDot--wyn" />
                    Wynik z inwestycji <em>+{pln(S.wynik)} · +{pct(S.ytd, 2)} YTD</em>
                  </span>
                </div>
              </div>
              <p className="ofNote amNote">
                Saldo urosło o {pln(zmiana)}, ale {pln(S.wplata.value)} z tego to Twoja wpłata. Strategia wypracowała {pln(S.wynik)}. W tym okresie nie było wypłat.
              </p>
            </div>
          </section>

          {/* Ekspozycja i oplaty */}
          <div className="amTwo">
            <section className="acctCard amCard">
              <h2 className="sectionTitle">Ekspozycja na klasy aktywów</h2>
              <p className="amCard__sub">Skład niżej pokazuje konkretne fundusze. Tu widzisz, na co realnie jesteś wystawiony.</p>
              <div className="amExp">
                {S.ekspozycja.map((e) => (
                  <div className="amExp__row" key={e.name}>
                    <span className="amExp__name">{e.name}</span>
                    <span className="amExp__val">{pln(e.value)}</span>
                    <span className="amExp__pct">{pct((e.value / S.value) * 100)}</span>
                    <span className="amExp__bar">
                      <span style={{ width: `${(e.value / S.value) * 100}%` }} />
                    </span>
                  </div>
                ))}
              </div>
            </section>
            <section className="acctCard amCard">
              <h2 className="sectionTitle">Opłaty pobrane w 2026</h2>
              <p className="amCard__sub">Informacje o strategii podają stawki. Tu widzisz, ile to realnie kosztowało.</p>
              <div className="amFees">
                <div className="amFees__row">
                  <span>
                    Za zarządzanie<em>{S.oplaty.zarzadzanie.note}</em>
                  </span>
                  <strong>{pln(S.oplaty.zarzadzanie.value)}</strong>
                </div>
                <div className="amFees__row">
                  <span>
                    Za sukces<em>{S.oplaty.sukces.note}</em>
                  </span>
                  <strong>{pln(S.oplaty.sukces.value)}</strong>
                </div>
                <div className="amFees__row is-sum">
                  <span>Razem w 2026</span>
                  <strong>{pln(oplatyRazem)}</strong>
                </div>
                <div className="amFees__row">
                  <span>Wpływ na wynik</span>
                  <strong>{S.oplaty.wplywPp.toFixed(2).replace('.', ',').replace('-', '−')} p.p.</strong>
                </div>
              </div>
              <p className="ofNote amNote">Stopa zwrotu +{pct(S.ytd, 2)} podana na górze jest już po opłatach.</p>
            </section>
          </div>

          {/* Sklad strategii */}
          <section className="corpSection">
            <div className="corpSection__head">
              <div className="corpSection__text">
                <h2 className="sectionTitle">Skład strategii</h2>
                <p className="corpHead__sub">wycena na {S.end.date}</p>
              </div>
            </div>
            <div className="corpCard corpShell">
              <div className="corpShell__inner">
                <div className="amFunds">
                  {S.sklad.map((f) => (
                    <div className="amFunds__row" key={f.name}>
                      <span className="otName">
                        <span className="otName__a">{f.name}</span>
                        <span className="otName__b">{f.tfi}</span>
                      </span>
                      <span className="otName is-right">
                        <span className="otName__a">{pln(f.value)}</span>
                        <span className="otName__b otTone--pos">+{pln(f.gain)}</span>
                      </span>
                    </div>
                  ))}
                  <div className="amFunds__row">
                    <span className="otName">
                      <span className="otName__a">Rezerwa gotówkowa</span>
                      <span className="otName__b">{S.rezerwa.note}</span>
                    </span>
                    <span className="otName__a">{pln(S.rezerwa.value)}</span>
                  </div>
                </div>
              </div>
              <div className="corpShell__foot">
                <div className="corpShell__row otFoot">
                  <span className="corpNote">{S.sklad.length} funduszy i rezerwa gotówkowa</span>
                  <span className="corpNote">Razem {pln(S.value)}</span>
                </div>
              </div>
            </div>
          </section>

          {/* Informacje o strategii */}
          <section className="corpSection">
            <div className="corpSection__head">
              <h2 className="sectionTitle">Informacje o strategii</h2>
            </div>
            <div className="acctCard amCard">
              <dl className="amInfo">
                {S.info.map(([k, v]) => (
                  <div key={k}>
                    <dt>{k}</dt>
                    <dd>{v}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </section>

          {/* Zarzadzanie strategia */}
          <section className="corpSection">
            <div className="corpSection__head">
              <h2 className="sectionTitle">Zarządzanie strategią</h2>
            </div>
            <div className="acctCard amCard">
              <div className="amMgmt">
                <div>
                  <span className="amStat__label">Doradca prowadzący</span>
                  <span className="amMgmt__name">{S.doradca.name}</span>
                  <span className="amStat__sub">{S.doradca.contact}</span>
                </div>
                <div>
                  <span className="amStat__label">Dokumenty</span>
                  {S.dokumenty.map((d) => (
                    <button type="button" className="amDoc" key={d}>
                      {d}
                      <ChevronRight size={13} />
                    </button>
                  ))}
                </div>
              </div>
              <div className="amClose">
                <span className="amMgmt__name">Zamknięcie strategii</span>
                <p className="amCard__sub">
                  Zamknięcie oznacza sprzedaż wszystkich funduszy w strategii i wypłatę środków na wskazany rachunek. Rozliczenie trwa do 5 dni roboczych. Wypłata,
                  po której wartość spadłaby poniżej {pln(S.minWartosc)}, również zamyka strategię.
                </p>
                <div className="amClose__actions">
                  <button type="button" className="btn amDanger" onClick={() => setOkno('wyplac')}>
                    Zamknij strategię
                  </button>
                  <button type="button" className="btn">
                    Zmień rachunek do wypłat
                  </button>
                </div>
              </div>
            </div>
          </section>
        </div>
      </div>

      {okno === 'dodaj' && <DodajOkno lista={lista} onClose={() => setOkno(null)} />}
      {okno === 'wyplac' && <WyplacOkno maxWyplata={maxWyplata} onClose={() => setOkno(null)} />}
    </div>
  );
}

/* ---------------------------------- okna ---------------------------------- */

function Okno({ title, sub, children, foot, onClose }: { title: string; sub: string; children: ReactNode; foot: ReactNode; onClose: () => void }) {
  useEffect(() => {
    const k = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', k);
    const o = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', k);
      document.body.style.overflow = o;
    };
  }, [onClose]);
  return (
    <div className="ofModal" role="dialog" aria-modal="true" aria-label={title} onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="ofModal__card amModal">
        <header className="ofModal__head">
          <div>
            <h2 className="ofModal__title">{title}</h2>
            <p className="ofModal__sub">{sub}</p>
          </div>
          <button type="button" className="ofModal__x" aria-label="Zamknij" onClick={onClose}>
            <X size={18} />
          </button>
        </header>
        <div className="ofModal__body amModal__body">{children}</div>
        <footer className="ofModal__foot">{foot}</footer>
      </div>
    </div>
  );
}

function Kwota({ value, onChange, error, hint }: { value: string; onChange: (v: string) => void; error?: string; hint: string }) {
  const v = parseZl(value);
  return (
    <label className="cfField">
      <span className={`cfInput amInput ${error ? 'is-error' : ''}`}>
        <input
          inputMode="decimal"
          placeholder="0,00"
          value={value}
          onChange={(e) => onChange(e.target.value.replace(/[^\d\s,.]/g, ''))}
          onBlur={() => v > 0 && onChange(zl(v))}
          aria-invalid={Boolean(error)}
        />
        <span className="cfInput__cur">PLN</span>
      </span>
      {error ? <span className="cfError">{error}</span> : <span className="cfField__label">{hint}</span>}
    </label>
  );
}

function Wiersze({ rows }: { rows: [string, string][] }) {
  return (
    <div className="cfData amRows">
      {rows.map(([l, v]) => (
        <div className="cfData__row cfData__row--plain" key={l}>
          <span className="cfData__label">{l}</span>
          <span className="cfData__value">{v}</span>
        </div>
      ))}
    </div>
  );
}

function Gotowe({ title, text }: { title: string; text: string }) {
  return (
    <div className="cfDone amDone">
      <span className="cfDone__icon" aria-hidden="true">
        <Check size={22} />
      </span>
      <h3 className="cfDone__title">{title}</h3>
      <p className="cfDone__sub">{text}</p>
    </div>
  );
}

/* AMD1–AMD5: kwota i rachunek → (ponizej minimum / za malo srodkow) → potwierdzenie → zlecona */
function DodajOkno({ lista, onClose }: { lista: Konto[]; onClose: () => void }) {
  const [krok, setKrok] = useState<1 | 2 | 3>(1);
  const [kwota, setKwota] = useState('');
  const [konto, setKonto] = useState(lista[0]?.id);
  const k = lista.find((x) => x.id === konto) ?? lista[0];
  const v = parseZl(kwota);
  const blad =
    v > 0 && v < S.minDoplata
      ? `Minimalna dopłata to ${pln(S.minDoplata)}.`
      : v > (k?.free ?? 0)
        ? `Na rachunku ${k.name} jest ${pln(k.free)} wolnej gotówki. Zmniejsz kwotę albo wybierz inny rachunek.`
        : undefined;
  const ok = v >= S.minDoplata && !blad;
  const sub = `${S.name} · ${pln(S.value)}`;

  if (krok === 3)
    return (
      <Okno title="Dopłata zlecona" sub={S.name} onClose={onClose} foot={<button type="button" className="btn btn--primary" onClick={onClose}>Gotowe</button>}>
        <Gotowe title="Zleciliśmy dopłatę" text={`${pln(v)} z rachunku ${k.name} zainwestujemy przy najbliższej wycenie, zwykle w ciągu 2 dni roboczych.`} />
      </Okno>
    );
  if (krok === 2)
    return (
      <Okno
        title="Potwierdź dopłatę"
        sub={S.name}
        onClose={onClose}
        foot={
          <>
            <span className="ofModal__hint" />
            <button type="button" className="btn" onClick={() => setKrok(1)}>
              Wstecz
            </button>
            <button type="button" className="btn btn--primary" onClick={() => setKrok(3)}>
              Potwierdzam
            </button>
          </>
        }
      >
        <Wiersze
          rows={[
            ['Kwota dopłaty', pln(v)],
            ['Z rachunku', `${k.name} · ${k.number}`],
            ['Po operacji zostanie', pln(k.free - v)],
            ['Wartość strategii po dopłacie', pln(S.value + v)],
            ['Kiedy zainwestujemy', 'przy najbliższej wycenie, zwykle 2 dni robocze'],
          ]}
        />
        <p className="ofNote amNote">
          Środki rozdzielimy zgodnie ze składem strategii: {S.ekspozycja.map((e) => `${e.name.toLowerCase()} ${pct((e.value / S.value) * 100)}`).join(' · ')}. Dopłata nie zmienia poziomu ryzyka ani benchmarku.
        </p>
      </Okno>
    );
  return (
    <Okno
      title="Dodaj środki"
      sub={sub}
      onClose={onClose}
      foot={
        <>
          <span className="ofModal__hint">Środki zainwestujemy zgodnie ze składem strategii.</span>
          <button type="button" className="btn" onClick={onClose}>
            Anuluj
          </button>
          <button type="button" className="btn btn--primary" aria-disabled={!ok} onClick={() => ok && setKrok(2)}>
            Dalej
          </button>
        </>
      }
    >
      <span className="cfField__label">Kwota dopłaty</span>
      <Kwota value={kwota} onChange={setKwota} error={blad} hint={`Minimalna dopłata: ${pln(S.minDoplata)}`} />
      <span className="cfField__label amLabel">Z którego rachunku</span>
      <div className="amRadios">
        {lista.map((x) => (
          <button type="button" role="radio" aria-checked={x.id === k.id} key={x.id} className={`cfAcct amRadio ${x.id === k.id ? 'is-on' : ''}`} onClick={() => setKonto(x.id)}>
            <span className="cfAcct__dot" aria-hidden="true" />
            <span className="cfAcct__text">
              <span className="cfAcct__name">{x.name}</span>
              <span className="cfAcct__sub">Wolna gotówka · {x.number}</span>
            </span>
            <span className="cfAcct__name">{pln(x.free)}</span>
          </button>
        ))}
      </div>
    </Okno>
  );
}

/* WD1–WD5: kwota i rachunek → (ponizej minimum / wyplata calosci) → potwierdzenie → zlecona */
function WyplacOkno({ maxWyplata, onClose }: { maxWyplata: number; onClose: () => void }) {
  const [krok, setKrok] = useState<1 | 2 | 3>(1);
  const czesciowa = maxWyplata >= S.minWyplata;
  const [calosc, setCalosc] = useState(!czesciowa);
  const [kwota, setKwota] = useState('');
  const [cel, setCel] = useState<'glowny' | 'bank'>('glowny');
  const v = calosc ? S.value : parseZl(kwota);
  const blad = calosc
    ? undefined
    : v > 0 && v < S.minWyplata
      ? `Minimalna wypłata to ${pln(S.minWyplata)}.`
      : v > maxWyplata
        ? `Dziś możesz wypłacić maksymalnie ${pln(maxWyplata)} — w strategii musi zostać ${pln(S.minWartosc)}. Większa kwota to wypłata całości.`
        : undefined;
  const ok = calosc || (v >= S.minWyplata && !blad);
  const celTxt = cel === 'glowny' ? 'Rachunek główny · 00-00-006858' : `${BANK.name} · ${BANK.number}`;

  if (krok === 3)
    return (
      <Okno title="Wypłata zlecona" sub={S.name} onClose={onClose} foot={<button type="button" className="btn btn--primary" onClick={onClose}>Gotowe</button>}>
        <Gotowe
          title={calosc ? 'Zleciliśmy zamknięcie strategii' : 'Zleciliśmy wypłatę'}
          text={`${pln(v)} trafi na ${cel === 'glowny' ? 'rachunek główny od razu po wycenie' : `rachunek ${BANK.name} w ciągu 2 dni roboczych`}.${calosc ? ' Rozliczenie zamknięcia trwa do 5 dni roboczych.' : ''}`}
        />
      </Okno>
    );
  if (krok === 2)
    return (
      <Okno
        title={calosc ? 'Potwierdź zamknięcie strategii' : 'Potwierdź wypłatę'}
        sub={S.name}
        onClose={onClose}
        foot={
          <>
            <span className="ofModal__hint" />
            <button type="button" className="btn" onClick={() => setKrok(1)}>
              Wstecz
            </button>
            <button type="button" className={`btn ${calosc ? 'amDangerFill' : 'btn--primary'}`} onClick={() => setKrok(3)}>
              {calosc ? 'Zamykam strategię' : 'Potwierdzam'}
            </button>
          </>
        }
      >
        <Wiersze
          rows={[
            ['Kwota wypłaty', pln(v)],
            ['Na rachunek', celTxt],
            ['Wartość strategii po wypłacie', calosc ? 'strategia zostanie zamknięta' : pln(S.value - v)],
            ['Kiedy', cel === 'glowny' ? 'od razu po wycenie' : 'do 2 dni roboczych'],
          ]}
        />
        <p className="ofNote amNote">Sprzedamy jednostki proporcjonalnie do składu strategii.</p>
      </Okno>
    );
  return (
    <Okno
      title="Wypłać środki"
      sub={`${S.name} · ${pln(S.value)}`}
      onClose={onClose}
      foot={
        <>
          <span className="ofModal__hint">Sprzedamy jednostki proporcjonalnie do składu strategii.</span>
          <button type="button" className="btn" onClick={onClose}>
            Anuluj
          </button>
          <button type="button" className="btn btn--primary" aria-disabled={!ok} onClick={() => ok && setKrok(2)}>
            Dalej
          </button>
        </>
      }
    >
      <span className="cfField__label">Kwota wypłaty</span>
      {calosc ? (
        <span className="cfInput amInput is-static">
          <input value={zl(S.value)} readOnly aria-label="Kwota wypłaty" />
          <span className="cfInput__cur">PLN</span>
        </span>
      ) : (
        <Kwota
          value={kwota}
          onChange={setKwota}
          error={blad}
          hint={`Wypłata od ${pln(S.minWyplata)}. Dziś możesz wypłacić maksymalnie ${pln(maxWyplata)} — w strategii musi zostać ${pln(S.minWartosc)}.`}
        />
      )}
      {!czesciowa && (
        <p className="ofNote ofNote--warn amNote">
          Wypłata częściowa nie jest dziś możliwa: po wypłacie minimum {pln(S.minWyplata)} wartość strategii spadłaby poniżej {pln(S.minWartosc)}. Możesz wypłacić całość — to zamyka strategię.
        </p>
      )}
      <label className={`amCheck ${calosc ? 'is-on' : ''}`}>
        <input type="checkbox" checked={calosc} disabled={!czesciowa} onChange={(e) => setCalosc(e.target.checked)} />
        <span>
          <span className="cfAcct__name">Wypłać całość — {pln(S.value)}</span>
          <span className="cfAcct__sub">Zamyka strategię i sprzedaje wszystkie jednostki</span>
        </span>
      </label>
      <span className="cfField__label amLabel">Na który rachunek</span>
      <div className="amRadios">
        {(
          [
            ['glowny', 'Rachunek główny', '00-00-006858', 'od razu po wycenie'],
            ['bank', `${BANK.name} · ${BANK.number}`, 'Rachunek zgłoszony w umowie', 'do 2 dni roboczych'],
          ] as const
        ).map(([id, n, s, t]) => (
          <button type="button" role="radio" aria-checked={cel === id} key={id} className={`cfAcct amRadio ${cel === id ? 'is-on' : ''}`} onClick={() => setCel(id)}>
            <span className="cfAcct__dot" aria-hidden="true" />
            <span className="cfAcct__text">
              <span className="cfAcct__name">{n}</span>
              <span className="cfAcct__sub">{s}</span>
            </span>
            <span className="cfAcct__sub">{t}</span>
          </button>
        ))}
      </div>
    </Okno>
  );
}
