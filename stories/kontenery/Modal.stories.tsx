import type { Meta, StoryObj } from '@storybook/react';
import { useRef, useState, type ReactElement } from 'react';
import { Modal } from '../../src/components/Modal';
import { ArrowDown, Check } from '../../src/icons/Feather';
import { ZadanieOkno } from '../../src/components/FizV10';
import { NabycieOkno, OdkupienieOkno } from '../../src/components/FioV10';

/**
 * Okno na środku ekranu (modal). Tło przyciemnia się, karta wjeżdża od dołu (0,2 s, ease.out).
 * Zamyka się krzyżykiem, kliknięciem w tło i klawiszem Esc; strona pod spodem się nie przewija.
 * Fokus przechodzi na krzyżyk i wraca do przycisku, który okno otworzył.
 *
 * Budowa: nagłówek (tytuł, podtytuł, krzyżyk) → przewijana treść → stopka:
 * podpowiedź po lewej, akcje po prawej (główna ostatnia).
 *
 * Rozmiary: `md` 640 px — dokumenty do przeczytania; `sm` 600 px — formularze zleceń.
 * Używany w: Oferta (Informacja dla inwestora), Asset Management (Dodaj / Wypłać środki).
 */
const meta: Meta<typeof Modal> = {
  title: 'Kontenery/Modal',
  component: Modal,
  parameters: { layout: 'padded', docs: { story: { inline: false, height: '680px' } } },
};
export default meta;
type S = StoryObj<typeof Modal>;

function Otwieracz({ label, children }: { label: string; children: (close: () => void) => ReactElement }) {
  const [open, setOpen] = useState(true);
  return (
    <>
      <button type="button" className="btn btn--primary" onClick={() => setOpen(true)}>
        {label}
      </button>
      {open && children(() => setOpen(false))}
    </>
  );
}

/** Formularz zlecenia (sm): podpowiedź w stopce, Anuluj + Dalej. */
export const Formularz: S = {
  render: () => (
    <Otwieracz label="Dodaj środki">
      {(close) => (
        <Modal
          title="Dodaj środki"
          sub="Strategia konserwatywna · 168 746,00 PLN"
          size="sm"
          onClose={close}
          hint="Środki zainwestujemy zgodnie ze składem strategii."
          foot={
            <>
              <button type="button" className="btn" onClick={close}>
                Anuluj
              </button>
              <button type="button" className="btn btn--primary" onClick={close}>
                Dalej
              </button>
            </>
          }
        >
          <p style={{ margin: 0, fontSize: 13, color: 'var(--muted)' }}>Tu pola formularza: kwota, wybór rachunku.</p>
        </Modal>
      )}
    </Otwieracz>
  ),
};

/** Dokument do przeczytania (md): akcja „Akceptuję” aktywna dopiero po przewinięciu do końca. */
export const Dokument: S = {
  render: () => {
    const Tresc = ({ close }: { close: () => void }) => {
      const ref = useRef<HTMLDivElement>(null);
      const [koniec, setKoniec] = useState(false);
      const akapity = Array.from({ length: 12 }, (_, i) => `Akapit ${i + 1}. Informacja o ryzyku inwestycyjnym, warunkach emisji i zasadach przydziału obligacji. Przed złożeniem zapisu zapoznaj się z pełną treścią dokumentu.`);
      return (
        <Modal
          title="Informacja dla inwestora"
          sub="VEHIS · seria M"
          onClose={close}
          bodyRef={ref}
          onBodyScroll={() => {
            const el = ref.current;
            if (el && el.scrollTop + el.clientHeight >= el.scrollHeight - 8) setKoniec(true);
          }}
          hint={
            koniec ? (
              <>
                <Check size={14} /> Przeczytane
              </>
            ) : (
              <>
                <ArrowDown size={14} /> Przewiń do końca, aby zaakceptować
              </>
            )
          }
          foot={
            <>
              <button type="button" className="btn" onClick={close}>
                Zamknij
              </button>
              <button type="button" className="btn btn--primary" aria-disabled={!koniec} onClick={() => koniec && close()}>
                Akceptuję
              </button>
            </>
          }
        >
          {akapity.map((t) => (
            <p key={t}>{t}</p>
          ))}
        </Modal>
      );
    };
    return <Otwieracz label="Informacja dla inwestora">{(close) => <Tresc close={close} />}</Otwieracz>;
  },
};

/** Potwierdzenie (sm): jedna akcja „Gotowe” po prawej. */
export const Potwierdzenie: S = {
  render: () => (
    <Otwieracz label="Potwierdź dopłatę">
      {(close) => (
        <Modal
          title="Dopłata zlecona"
          sub="Strategia konserwatywna"
          size="sm"
          onClose={close}
          foot={
            <button type="button" className="btn btn--primary" onClick={close}>
              Gotowe
            </button>
          }
        >
          <div className="cfDone cfDone--modal">
            <span className="cfDone__icon" aria-hidden="true">
              <Check size={22} />
            </span>
            <h3 className="cfDone__title">Zleciliśmy dopłatę</h3>
            <p className="cfDone__sub">60 000,00 PLN z rachunku Główny zainwestujemy przy najbliższej wycenie, zwykle w ciągu 2 dni roboczych.</p>
          </div>
        </Modal>
      )}
    </Otwieracz>
  ),
};

/** FIZ — żądanie wykupu (sm, 3 kroki): fundusz z otwartym oknem → liczba certyfikatów (tylko liczby całkowite, chip „Wszystkie”) → potwierdzenie → przyjęte. Otwierany z „Złóż żądanie wykupu” w nagłówku ekranu albo ze statusu okna. */
export const ZadanieWykupuFIZ: S = {
  name: 'FIZ — żądanie wykupu',
  render: () => <Otwieracz label="Złóż żądanie wykupu">{(close) => <ZadanieOkno onClose={close} onDone={() => {}} />}</Otwieracz>,
};

/** FIO — zlecenie odkupienia (sm, 3 kroki): pozycja fundusz × rachunek → kwota PLN (chip „Wszystkie jednostki”, szacunek jednostek w stopce) → potwierdzenie → przyjęte. Realizacja po najbliższym dniu wyceny. */
export const OdkupienieFIO: S = {
  name: 'FIO — zlecenie odkupienia',
  render: () => <Otwieracz label="Zleć odkupienie">{(close) => <OdkupienieOkno onClose={close} onDone={() => {}} />}</Otwieracz>,
};

/** FIO — zlecenie nabycia: ten sam formularz co odkupienie, limitem jest wolna gotówka PLN na rachunku pozycji; po potwierdzeniu kwota zostaje zablokowana. */
export const NabycieFIO: S = {
  name: 'FIO — kup jednostki',
  render: () => <Otwieracz label="Kup jednostki">{(close) => <NabycieOkno onClose={close} onDone={() => {}} />}</Otwieracz>,
};
