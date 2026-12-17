import type { Meta, StoryObj } from '@storybook/react';
import { useState } from 'react';
import { CashDrawerV10 } from '../../src/components/CashDrawerV10';
import { Filtry } from '../../src/components/OfertaTabeleV10';
import { X } from '../../src/icons/Feather';
import type { CashKind } from '../../src/data/cashV10';

/**
 * Panel wysuwany z prawej (drawer). Wjeżdża z prawej krawędzi (0,26 s, ease.out), nie dotyka krawędzi okna,
 * tło pod nim przyciemnia się. Zamyka się krzyżykiem, kliknięciem w tło albo klawiszem Esc;
 * fokus przechodzi na krzyżyk i wraca na przycisk po zamknięciu.
 *
 * Budowa: nagłówek (tytuł, podtytuł, krzyżyk) → treść przewijana → opcjonalna stopka z akcjami
 * (akcja główna po prawej).
 */
const meta: Meta = {
  title: 'Kontenery/Drawer (panel z prawej)',
  parameters: { layout: 'padded', docs: { story: { inline: false, height: '720px' } } },
};
export default meta;
type S = StoryObj;

const Gotowka = ({ start }: { start: CashKind }) => {
  const [kind, setKind] = useState<CashKind | null>(start);
  return (
    <>
      <div style={{ display: 'flex', gap: 8 }}>
        {(['Wolna gotówka', 'Gotówka zablokowana', 'Środki w drodze'] as CashKind[]).map((k) => (
          <button type="button" className="btn" key={k} onClick={() => setKind(k)}>
            {k}
          </button>
        ))}
      </div>
      <CashDrawerV10 kind={kind} currency="Łącznie" onClose={() => setKind(null)} onOpenAccount={() => {}} canOpen={() => true} />
    </>
  );
};

/** Gotówka (Portfel → kafelki gotówki): suma, rozbicie na waluty, rachunki z pozycjami. */
export const WolnaGotowka: S = { name: 'Gotówka — wolna', render: () => <Gotowka start="Wolna gotówka" /> };
/** Środki w drodze: dodatkowo przełącznik Należności / Zobowiązania. */
export const SrodkiWDrodze: S = { name: 'Gotówka — środki w drodze', render: () => <Gotowka start="Środki w drodze" /> };

/** Filtry tabel w Ofercie: pola wyboru w treści, w stopce „Wyczyść” i „Pokaż wyniki”. Kliknij „Filtry”. */
export const FiltryOferty: S = {
  name: 'Filtry (Oferta)',
  render: () => <Filtry pola={['Kategoria', 'TFI', 'Waluta', 'Poziom ryzyka']} aktywne={1} wyniki={128} />,
};

/** Szablon pustego panelu — klasy, z których składa się każdy drawer. */
export const Szablon: S = {
  render: () => {
    const [open, setOpen] = useState(true);
    return (
      <>
        <button type="button" className="btn btn--primary" onClick={() => setOpen(true)}>
          Otwórz panel
        </button>
        {open && (
          <div className="drawerRoot">
            <div className="drawerBackdrop" onClick={() => setOpen(false)} />
            <aside className="drawer otDrawer" role="dialog" aria-modal="true" aria-labelledby="sbDrawerTitle">
              <div className="drawer__head">
                <div className="drawer__titleBlock">
                  <h2 className="drawer__title" id="sbDrawerTitle">
                    Tytuł panelu
                  </h2>
                  <span className="drawer__sub">Podtytuł — kontekst albo stan</span>
                </div>
                <button type="button" className="drawer__close" aria-label="Zamknij" onClick={() => setOpen(false)}>
                  <X size={18} />
                </button>
              </div>
              <div className="otDrawer__body">
                <p className="drawer__note">Treść panelu — przewija się, nagłówek i stopka stoją.</p>
              </div>
              <div className="otDrawer__foot">
                <button type="button" className="btn btn--ghost" onClick={() => setOpen(false)}>
                  Anuluj
                </button>
                <button type="button" className="btn btn--primary" onClick={() => setOpen(false)}>
                  Zapisz
                </button>
              </div>
            </aside>
          </div>
        )}
      </>
    );
  },
};
