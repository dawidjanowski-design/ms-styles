/* IKZE, ktorego klient jeszcze nie ma — wireframe P06 (1137:253). Karta z
   krotkim opisem i otwarciem rachunku, pod nia porownanie z IKE, ktore klient
   ma. Po „Otwórz rachunek IKZE” App pokazuje zwykla karte rachunku (P06b). */

import { useRef } from 'react';
import { ChevronRight } from '../icons/Feather';

const FAKTY = [
  { label: 'Roczny limit wpłat', value: '12 200,00 PLN' },
  { label: 'Korzyść podatkowa', value: 'odliczenie w PIT' },
  { label: 'Wypłata bez podatku', value: 'po 65. roku życia' },
  { label: 'Minimalna wpłata', value: 'brak' },
];

const POROWNANIE = [
  { label: 'Roczny limit wpłat', ike: '40 000,00 PLN', ikze: '12 200,00 PLN' },
  { label: 'Ulga w rocznym PIT', ike: 'nie', ikze: 'tak' },
  { label: 'Podatek przy wypłacie', ike: 'brak po 60. roku', ikze: '10% ryczałtu po 65. roku' },
  { label: 'Wartość na dziś', ike: '506 237,00 PLN', ikze: '—' },
];

export function IkzeV10({ onBack, onOpen }: { onBack: () => void; onOpen: () => void }) {
  const porownanieRef = useRef<HTMLElement>(null);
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
              Rachunki
            </button>
            <ChevronRight size={13} className="crumbs__sep" />
            <span className="crumbs__current">IKZE</span>
          </nav>

          <div className="corpHead">
            <div className="corpHead__text">
              <h1 className="corpHead__title">IKZE</h1>
              <p className="corpHead__sub">Rachunek emerytalny · nie posiadasz</p>
            </div>
          </div>

          <section className="corpSection">
            <div className="acctCard ikzeIntro">
              <h2 className="ikzeIntro__title">Nie masz jeszcze rachunku IKZE</h2>
              <p className="ikzeIntro__text">
                IKZE to drugi rachunek emerytalny obok IKE. Wpłaty odliczysz od podstawy opodatkowania już w rocznym PIT —
                korzyść podatkową masz od razu, a nie dopiero przy wypłacie.
              </p>
              <div className="resultCard__stats ikzeIntro__stats">
                {FAKTY.map((f) => (
                  <div className="resultStat" key={f.label}>
                    <span className="resultStat__label">{f.label}</span>
                    <span className="resultStat__value">{f.value}</span>
                  </div>
                ))}
              </div>
              <div className="ikzeIntro__actions">
                <button type="button" className="btn btn--primary" onClick={onOpen}>
                  Otwórz rachunek IKZE
                </button>
                <button
                  type="button"
                  className="btn"
                  onClick={() => porownanieRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })}
                >
                  Porównaj IKE i IKZE
                </button>
                <span className="corpNote">Otwarcie trwa kilka minut, bez wizyty w oddziale.</span>
              </div>
            </div>
          </section>

          <section className="corpSection" ref={porownanieRef}>
            <div className="corpSection__head">
              <h2 className="sectionTitle">Czym IKZE różni się od Twojego IKE</h2>
            </div>
            <div className="corpCard corpShell">
              <div className="corpShell__inner">
                <div className="ikzeCmp">
                  <div className="ikzeCmp__row ikzeCmp__row--head">
                    <span />
                    <span>IKE · masz</span>
                    <span>IKZE · nie masz</span>
                  </div>
                  {POROWNANIE.map((r) => (
                    <div className="ikzeCmp__row" key={r.label}>
                      <span className="ikzeCmp__label">{r.label}</span>
                      <span>{r.ike}</span>
                      <span>{r.ikze}</span>
                    </div>
                  ))}
                </div>
              </div>
              <div className="corpShell__foot">
                <div className="corpShell__row">
                  <span className="corpNote">Limity i zasady podatkowe zmieniają się co roku.</span>
                </div>
              </div>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
