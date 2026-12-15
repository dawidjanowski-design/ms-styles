/* Nr 12/13: ekran „Oferta” z wireframe'ow 647:27 — etap 1: zakladki, karty
   ofert prywatnych i publicznych, Asset Management, okno „Informacja dla
   inwestora” (O05m) i zapis na emisje w ukladzie wyplaty gotowki.
   Zakladki z tabelami (fundusze, obligacje notowane, FIZ) — etap 2. */

import { useEffect, useMemo, useRef, useState } from 'react';
import {
  AM_KROKI,
  AM_STRATEGIE,
  INFORMACJA_DLA_INWESTORA,
  OFERTA_TABS,
  OFERTY_PRYWATNE,
  OFERTY_PUBLICZNE,
  type Emisja,
  type OfertaTab,
} from '../data/ofertaV10';
import { V10_ACCOUNT_GROUPS } from '../data/portfolio';
import { clientGroups, hasScenario, type ClientId } from '../data/clientsV10';
import { Rachunki, konta, parseZl, zl, type Konto } from './CashFlowV10';
import { ArrowDown, Check, ChevronRight, X } from '../icons/Feather';

const proc = (v: number) => `${v.toFixed(2).replace('.', ',')}%`;

export function OfertaV10({
  client,
  onOpenPortfolio,
  onCash,
}: {
  client: ClientId;
  onOpenPortfolio: () => void;
  onCash: () => void;
}) {
  const [tab, setTab] = useState<OfertaTab>('prywatne');
  const [info, setInfo] = useState<Emisja | null>(null);
  const [zapis, setZapis] = useState<Emisja | null>(null);
  const groups = useMemo(() => (hasScenario(client) ? clientGroups(client) : V10_ACCOUNT_GROUPS), [client]);
  /* strategia, ktora klient ma w portfelu — po nazwie rachunku AM */
  const mojeStrategie = useMemo(
    () =>
      groups
        .filter((g) => g.id === 'am')
        .flatMap((g) => g.accounts.map((a) => a.name.toLowerCase())),
    [groups]
  );

  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [zapis]);

  if (zapis) {
    return <ZapisV10 emisja={zapis} lista={konta(groups)} onBack={() => setZapis(null)} onPortfolio={onOpenPortfolio} />;
  }

  return (
    <div className="screenOuter">
      <div className="screen">
        <div className="content content--airy">
          <div className="corpHead">
            <div className="corpHead__text">
              <h1 className="corpHead__title">Oferta</h1>
            </div>
          </div>

          <nav className="ofTabs" role="tablist" aria-label="Rodzaj oferty">
            {OFERTA_TABS.map((t) => (
              <button
                type="button"
                role="tab"
                aria-selected={tab === t.id}
                key={t.id}
                className={`ofTabs__tab ${tab === t.id ? 'is-on' : ''}`}
                onClick={() => setTab(t.id)}
              >
                {t.label}
                <span className="ofTabs__count">{t.count}</span>
              </button>
            ))}
          </nav>

          {tab === 'prywatne' && (
            <section className="corpSection">
              <div className="corpSection__head ofHead">
                <h2 className="sectionTitle">Oferty prywatne</h2>
                <p className="ofHead__sub">Propozycje nabycia kierowane imiennie do Ciebie. Nie są publikowane i nie można ich przekazywać dalej.</p>
              </div>
              <p className="ofNote ofNote--warn">
                Propozycja nabycia trafia maksymalnie do 149 osób, dlatego miejsc jest mniej, a czas na odpowiedź krótszy niż przy emisji publicznej.
              </p>
              <div className="ofGrid ofGrid--2">
                {OFERTY_PRYWATNE.map((e) => (
                  <EmisjaCard key={e.id} e={e} badge="Tylko dla Ciebie" prywatna onZapis={() => setInfo(e)} />
                ))}
              </div>
              <p className="corpNote ofRisk">Inwestowanie w instrumenty finansowe wiąże się z ryzykiem utraty części lub całości zainwestowanych środków.</p>
            </section>
          )}

          {tab === 'publiczne' && (
            <section className="corpSection">
              <div className="corpSection__head ofHead">
                <h2 className="sectionTitle">Oferty publiczne</h2>
                <p className="ofHead__sub">Emisje dostępne dla wszystkich klientów, na które możesz zapisać się samodzielnie.</p>
              </div>
              <div className="ofGrid ofGrid--3">
                {OFERTY_PUBLICZNE.map((e) => (
                  <EmisjaCard key={e.id} e={e} badge={e.kind} onZapis={() => setInfo(e)} />
                ))}
              </div>
              <p className="corpNote ofRisk">Inwestowanie w instrumenty finansowe wiąże się z ryzykiem utraty części lub całości zainwestowanych środków.</p>
            </section>
          )}

          {tab === 'am' && (
            <section className="corpSection">
              <div className="corpSection__head ofHead">
                <h2 className="sectionTitle">Asset Management</h2>
                <p className="ofHead__sub">
                  Portfele zarządzane przez naszych zarządzających. Strategii nie kupujesz online — otwierasz ją na podstawie umowy o zarządzanie, po rozmowie z doradcą.
                </p>
              </div>
              <ol className="ofSteps">
                {AM_KROKI.map((k, i) => (
                  <li className="ofStep" key={k.title}>
                    <span className="ofStep__no">{i + 1}</span>
                    <span className="ofStep__text">
                      <span className="ofStep__title">{k.title}</span>
                      <span className="ofStep__sub">{k.sub}</span>
                    </span>
                  </li>
                ))}
              </ol>
              <div className="ofGrid ofGrid--2">
                {AM_STRATEGIE.map((s) => {
                  const mam = mojeStrategie.includes(s.name.toLowerCase());
                  return (
                    <article className="ofCard" key={s.id}>
                      <div className="ofCard__top">
                        <div className="ofCard__title">
                          <h3 className="ofCard__name">{s.name}</h3>
                          <p className="ofCard__desc">{s.desc}</p>
                        </div>
                        {mam && <span className="ofBadge ofBadge--pos">Masz tę strategię</span>}
                      </div>
                      <div className="ofKpis">
                        <span className="ofKpi">
                          <span className="ofKpi__value is-pos">{s.result}</span>
                          <span className="ofKpi__label">wynik za 12 miesięcy</span>
                        </span>
                        <span className="ofKpi">
                          <span className="ofKpi__value">{s.sri}</span>
                          <span className="ofKpi__label">profil ryzyka SRI</span>
                        </span>
                        <span className="ofKpi">
                          <span className="ofKpi__value">{s.horizon}</span>
                          <span className="ofKpi__label">horyzont</span>
                        </span>
                      </div>
                      <dl className="ofFacts">
                        <div><dt>Minimalna wartość portfela</dt><dd>{s.min}</dd></div>
                        <div><dt>Opłata za zarządzanie</dt><dd>{s.fee}</dd></div>
                        <div><dt>Opłata od wyniku</dt><dd>{s.success}</dd></div>
                      </dl>
                      <div className="ofCard__actions">
                        {mam ? (
                          <>
                            <button type="button" className="btn btn--primary" onClick={onOpenPortfolio}>
                              Zobacz w Portfelu
                            </button>
                            <button type="button" className="btn" onClick={onCash}>
                              Dopłać środki
                            </button>
                          </>
                        ) : (
                          <>
                            <button type="button" className="btn btn--primary">
                              Poznaj strategię
                            </button>
                            <button type="button" className="btn">
                              Umów rozmowę
                            </button>
                          </>
                        )}
                      </div>
                    </article>
                  );
                })}
              </div>
              <p className="ofNote">
                Wyniki historyczne nie gwarantują przyszłych. Opłata od wyniku naliczana jest rocznie, zgodnie z umową o zarządzanie. Minimalna wartość portfela dotyczy wartości początkowej.
              </p>
            </section>
          )}

          {(tab === 'fundusze' || tab === 'obligacje' || tab === 'fiz') && (
            <section className="corpSection">
              <div className="corpCard ofSoon">
                <p className="corpNote">Ta zakładka będzie w kolejnym etapie.</p>
              </div>
            </section>
          )}
        </div>
      </div>

      {info && (
        <InfoModal
          e={info}
          onClose={() => setInfo(null)}
          onAccept={() => {
            setZapis(info);
            setInfo(null);
          }}
        />
      )}
    </div>
  );
}

/* ---------------------------------- karta ---------------------------------- */

function EmisjaCard({ e, badge, prywatna, onZapis }: { e: Emisja; badge: string; prywatna?: boolean; onZapis: () => void }) {
  return (
    <article className="ofCard">
      <div className="ofCard__top">
        <div className="ofCard__title">
          <h3 className="ofCard__name">{e.issuer}</h3>
          <p className="ofCard__desc">{e.series}</p>
        </div>
        <span className={`ofBadge ${prywatna ? 'ofBadge--warn' : ''}`}>{badge}</span>
      </div>
      <div className="ofRate">
        <span className="ofRate__base">{e.base}</span>
        <span className="ofRate__value">{proc(e.rate)}*</span>
        <span className="ofRate__note">* {e.note}</span>
      </div>
      <dl className="ofFacts">
        <div><dt>Zapisy do</dt><dd>{e.until}</dd></div>
        <div><dt>Minimalny zapis</dt><dd>{zl(e.min).replace(',00', '')} PLN</dd></div>
      </dl>
      <div className="ofCard__actions">
        <button type="button" className="btn btn--primary" onClick={onZapis}>
          Zapisz się
        </button>
        {prywatna && (
          <button type="button" className="btn">
            Szczegóły
          </button>
        )}
      </div>
    </article>
  );
}

/* ------------------------- okno informacji dla inwestora ------------------------- */

function InfoModal({ e, onClose, onAccept }: { e: Emisja; onClose: () => void; onAccept: () => void }) {
  const tekst = INFORMACJA_DLA_INWESTORA(e.issuer, e.series);
  const ref = useRef<HTMLDivElement>(null);
  const [koniec, setKoniec] = useState(false);
  const [akapit, setAkapit] = useState(1);
  const sprawdz = () => {
    const el = ref.current;
    if (!el) return;
    if (el.scrollTop + el.clientHeight >= el.scrollHeight - 8) setKoniec(true);
    const ps = [...el.querySelectorAll('p')];
    const dol = el.getBoundingClientRect().bottom;
    setAkapit(Math.max(1, ps.filter((p) => p.getBoundingClientRect().top < dol - 40).length));
  };
  useEffect(() => {
    sprawdz();
    const k = (ev: KeyboardEvent) => ev.key === 'Escape' && onClose();
    window.addEventListener('keydown', k);
    const o = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', k);
      document.body.style.overflow = o;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="ofModal" role="dialog" aria-modal="true" aria-labelledby="ofModalTitle" onMouseDown={(ev) => ev.target === ev.currentTarget && onClose()}>
      <div className="ofModal__card">
        <header className="ofModal__head">
          <div>
            <h2 className="ofModal__title" id="ofModalTitle">
              Informacja dla inwestora
            </h2>
            <p className="ofModal__sub">
              {e.issuer} · {e.series.toLowerCase()}
            </p>
          </div>
          <button type="button" className="ofModal__x" aria-label="Zamknij" onClick={onClose}>
            <X size={18} />
          </button>
        </header>
        <div className="ofModal__body" ref={ref} onScroll={sprawdz}>
          {tekst.map((t, i) => (
            <p key={i}>{t}</p>
          ))}
        </div>
        <footer className="ofModal__foot">
          <span className="ofModal__hint">
            {koniec ? (
              <>
                <Check size={14} /> Przeczytane
              </>
            ) : (
              <>
                <ArrowDown size={14} /> Przewiń do końca, aby zaakceptować · {akapit} z {tekst.length}
              </>
            )}
          </span>
          <button type="button" className="btn" onClick={onClose}>
            Zamknij
          </button>
          <button type="button" className="btn btn--primary" aria-disabled={!koniec} onClick={() => koniec && onAccept()}>
            Akceptuję
          </button>
        </footer>
      </div>
    </div>
  );
}

/* ------------------------------------ zapis ------------------------------------ */

function ZapisV10({
  emisja: e,
  lista,
  onBack,
  onPortfolio,
}: {
  emisja: Emisja;
  lista: Konto[];
  onBack: () => void;
  onPortfolio: () => void;
}) {
  const start = lista.find((x) => x.free >= e.min) ?? lista.find((x) => x.free > 0) ?? lista[0];
  const [wybrany, setWybrany] = useState(start?.id);
  const k = lista.find((x) => x.id === wybrany) ?? lista[0];
  const [kwota, setKwota] = useState('');
  const [zlozony, setZlozony] = useState<{ kwota: number; konto: Konto } | null>(null);
  const v = parseZl(kwota);
  const sztuki = Math.floor(v / e.unit);
  const ponizejMin = v > 0 && v < e.min;
  const zaDuzo = v > (k?.free ?? 0);
  const ok = v >= e.min && !zaDuzo;
  const jednostka = e.kind === 'FIZ' ? 'certyfikatów' : 'obligacji';

  return (
    <div className="screenOuter">
      <div className="screen">
        <div className="content content--airy">
          <nav className="crumbs" aria-label="Ścieżka nawigacji">
            <button type="button" className="crumbs__link" onClick={onBack}>
              Oferta
            </button>
            <ChevronRight size={13} className="crumbs__sep" />
            <span className="crumbs__current">Zapis na emisję</span>
          </nav>

          <div className="corpHead">
            <div className="corpHead__text">
              <h1 className="corpHead__title">Zapis na emisję</h1>
              <p className="corpHead__sub">
                {e.issuer} · {e.series.toLowerCase()}
              </p>
            </div>
            <div className="acctValue">
              <span className="acctValue__label">Zapisy do</span>
              <span className="acctValue__amount ofUntil">{e.until}</span>
            </div>
          </div>

          {zlozony ? (
            <section className="corpSection">
              <div className="corpCard corpShell">
                <div className="corpShell__inner">
                  <div className="cfDone">
                    <span className="cfDone__icon" aria-hidden="true">
                      <Check size={22} />
                    </span>
                    <h2 className="cfDone__title">Zapis złożony</h2>
                    <p className="cfDone__sub">
                      Zablokowaliśmy {zl(zlozony.kwota)} PLN na rachunku {zlozony.konto.name}. O przydziale poinformujemy po zakończeniu zapisów.
                    </p>
                  </div>
                  <div className="cfData">
                    {[
                      ['Emisja', `${e.issuer} · ${e.series.toLowerCase()}`],
                      ['Z rachunku', `${zlozony.konto.name} · ${zlozony.konto.number}`],
                      ['Kwota zapisu', `${zl(zlozony.kwota)} PLN`],
                      [`Liczba ${jednostka}`, String(Math.floor(zlozony.kwota / e.unit))],
                      ['Status', 'Złożony · oczekuje na przydział'],
                    ].map(([l, val]) => (
                      <div className="cfData__row cfData__row--plain" key={l}>
                        <span className="cfData__label">{l}</span>
                        <span className="cfData__value">{val}</span>
                      </div>
                    ))}
                  </div>
                </div>
                <div className="corpShell__foot">
                  <div className="corpShell__row cfFoot cfFoot--actions">
                    <button type="button" className="btn btn--primary" onClick={onPortfolio}>
                      Przejdź do portfela
                    </button>
                    <button type="button" className="btn" onClick={onBack}>
                      Wróć do oferty
                    </button>
                  </div>
                </div>
              </div>
            </section>
          ) : (
            <>
              <section className="corpSection">
                <div className="corpSection__head">
                  <h2 className="sectionTitle">Emisja</h2>
                </div>
                <div className="corpCard corpShell">
                  <div className="corpShell__inner">
                    <div className="ofSum">
                      <span className="ofKpi">
                        <span className="ofKpi__value">{proc(e.rate)}*</span>
                        <span className="ofKpi__label">{e.base}</span>
                      </span>
                      <span className="ofKpi">
                        <span className="ofKpi__value">{zl(e.min).replace(',00', '')} PLN</span>
                        <span className="ofKpi__label">minimalny zapis</span>
                      </span>
                      <span className="ofKpi">
                        <span className="ofKpi__value">{zl(e.unit).replace(',00', '')} PLN</span>
                        <span className="ofKpi__label">{e.kind === 'FIZ' ? 'cena certyfikatu' : 'wartość nominalna obligacji'}</span>
                      </span>
                    </div>
                  </div>
                  <div className="corpShell__foot">
                    <div className="corpShell__row">
                      <span className="corpNote">* {e.note}</span>
                    </div>
                  </div>
                </div>
              </section>

              <section className="corpSection">
                <div className="corpSection__head">
                  <h2 className="sectionTitle">Z rachunku</h2>
                </div>
                {k && <Rachunki lista={lista} k={k} wybierz={setWybrany} mode="wyplata" />}
              </section>

              <section className="corpSection">
                <div className="corpSection__head">
                  <h2 className="sectionTitle">Kwota zapisu</h2>
                </div>
                <div className="corpCard corpShell">
                  <div className="corpShell__inner">
                    <div className="cfForm">
                      <label className="cfField">
                        <span className="cfField__label">Kwota</span>
                        <span className={`cfInput ${zaDuzo || ponizejMin ? 'is-error' : ''}`}>
                          <input
                            inputMode="decimal"
                            placeholder={zl(e.min)}
                            value={kwota}
                            onChange={(ev) => setKwota(ev.target.value.replace(/[^\d\s,.]/g, ''))}
                            onBlur={() => v > 0 && setKwota(zl(v))}
                            aria-invalid={zaDuzo || ponizejMin}
                          />
                          <span className="cfInput__cur">PLN</span>
                        </span>
                        {ponizejMin && (
                          <span className="cfError" role="alert">
                            Minimalny zapis to {zl(e.min)} PLN.
                          </span>
                        )}
                        {zaDuzo && !ponizejMin && (
                          <span className="cfError" role="alert">
                            Na rachunku {k.name} jest {zl(k.free)} PLN wolnej gotówki. Zmniejsz kwotę albo wybierz inny rachunek.
                          </span>
                        )}
                      </label>
                      <div className="cfChips">
                        <button type="button" className="cfChip" onClick={() => setKwota(zl(e.min))}>
                          Minimum — {zl(e.min).replace(',00', '')}
                        </button>
                        {k && k.free >= e.min && (
                          <button type="button" className="cfChip" onClick={() => setKwota(zl(Math.floor(k.free / e.unit) * e.unit))}>
                            Cała wolna gotówka — {zl(Math.floor(k.free / e.unit) * e.unit).replace(',00', '')}
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                  <div className="corpShell__foot">
                    <div className="cfSummary">
                      <div className="cfSummary__row">
                        <span>Liczba {jednostka}</span>
                        <span>{ok ? sztuki : '—'}</span>
                      </div>
                      <div className="cfSummary__row">
                        <span>Zablokujemy na rachunku {k?.name}</span>
                        <span>{ok ? `${zl(v)} PLN` : '—'}</span>
                      </div>
                      <div className="cfSummary__row">
                        <span>Przydział</span>
                        <span>po zakończeniu zapisów</span>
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
                <button type="button" className="btn btn--primary" aria-disabled={!ok} onClick={() => ok && k && setZlozony({ kwota: v, konto: k })}>
                  Złóż zapis{ok ? ` na ${zl(v)} PLN` : ''}
                </button>
                <button type="button" className="btn" onClick={onBack}>
                  Anuluj
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
