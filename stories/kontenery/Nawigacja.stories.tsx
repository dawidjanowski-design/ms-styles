import type { Meta, StoryObj } from '@storybook/react';
import { useState } from 'react';
import { AppHeader, Pills } from '../../src/components/ui';
import { useScreenBarV10 } from '../../src/components/ScreenBarV10';
import { AccountFilterV10, type AccountOption } from '../../src/components/AccountFilterV10';
import { ChevronRight } from '../../src/icons/Feather';
import { CURRENCIES, type Currency } from '../../src/data/currencies';

const KONTA: AccountOption[] = [
  { id: 'glowny', name: 'Rachunek Główny', number: '00-00-006858', meta: '6 serii' },
  { id: 'oki', name: 'OKI', number: '00-00-006859', meta: '2 serie' },
  { id: 'ike', name: 'IKE', number: '00-00-007120', meta: '2 serie' },
];

function Ekran({ akcja }: { akcja?: string }) {
  const tytul = akcja ? 'Fundusze Inwestycyjne Zamknięte' : 'Obligacje korporacyjne';
  const [cur, setCur] = useState<Currency>('Łącznie');
  const [konta, setKonta] = useState(KONTA.map((k) => k.id));
  /* Ten sam hook co na ekranach: pasek wjezdza po przewinieciu, sterowanie ekranu przykleja sie w nim po prawej */
  const { holderRef, bar } = useScreenBarV10(true, <span className="sbNavTitle">{tytul}</span>, [cur, konta.length]);
  return (
    <>
      <AppHeader active="Portfel" styleId="10" client="dj" />
      <div className="screenOuter">
        {bar}
        <div className="screen">
          <div className="content content--airy">
            <nav className="crumbs" aria-label="Ścieżka nawigacji">
              <button type="button" className="crumbs__link">
                Portfel
              </button>
              <ChevronRight size={13} className="crumbs__sep" />
              <span className="crumbs__current">{tytul}</span>
            </nav>
            <div className="corpHead">
              <div className="corpHead__text">
                <h1 className="corpHead__title">{tytul}</h1>
                <p className="corpHead__sub">Przewiń w dół, żeby zobaczyć pasek ekranu</p>
              </div>
              <div className="corpHead__dock" ref={holderRef}>
                <div className="corpHead__scope">
                  <AccountFilterV10 options={KONTA} value={konta} onChange={setKonta} />
                  {akcja ? (
                    <button type="button" className="btn btn--primary">
                      {akcja}
                    </button>
                  ) : (
                    <Pills items={CURRENCIES} value={cur} onChange={(v) => setCur(v as Currency)} />
                  )}
                </div>
              </div>
            </div>
            {Array.from({ length: 6 }, (_, i) => (
              <section className="corpSection" key={i}>
                <div className="corpSection__head">
                  <h2 className="sectionTitle">Sekcja {i + 1}</h2>
                </div>
                <div className="acctCard" style={{ height: 220 }} />
              </section>
            ))}
          </div>
        </div>
      </div>
    </>
  );
}

/**
 * Nawigacja przy przewijaniu — trzy stany:
 *
 * 1. **Góra strony:** pełny nagłówek aplikacji (logo, menu główne, powiadomienia, użytkownik), pod nim nagłówek ekranu z przełącznikami.
 * 2. **Po przewinięciu:** nagłówek aplikacji odjeżdża do góry, na jego miejsce wjeżdża niższy pasek ekranu z logo i nazwą ekranu.
 *    Przełączniki ekranu (rachunki, waluty) nie są kopiowane — ten sam element przykleja się w pasku po prawej, więc zachowuje stan.
 * 3. **Klik w logo w pasku:** nagłówek aplikacji wraca nad pasek; dalsze przewinięcie w dół (ponad 24 px) chowa go z powrotem.
 *
 * Przewiń podgląd poniżej. Pełne ekrany z tym zachowaniem: Wzorce → Ekrany.
 */
const meta: Meta = {
  title: 'Kontenery/Nawigacja przy przewijaniu',
  parameters: { layout: 'fullscreen', docs: { story: { inline: false, height: '640px' } } },
};
export default meta;

export const Przewijanie: StoryObj = { name: 'Przewijanie', render: () => <Ekran /> };

/** Akcja klasy w nagłówku (jedyny grafitowy przycisk ekranu) obok zakresu rachunków — przykleja się w pasku razem z nim. Np. FIZ: „Złóż żądanie wykupu”, gdy jest otwarte okno. */
export const ZAkcjaKlasy: StoryObj = { name: 'Z akcją klasy', render: () => <Ekran akcja="Złóż żądanie wykupu" /> };
