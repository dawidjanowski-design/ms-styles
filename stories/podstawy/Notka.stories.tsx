import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import type { ReactNode } from 'react';
import { Alert, Footnote, Note } from '../../src/components/Note';
import { CORP_SERIES, CORP_SERIES_DETAIL } from '../../src/data/corpV10';
import { kwota } from '../../src/data/corpMath';

/* Dane z prawdziwej serii z ogloszonym wykupem (Victoria Dom, seria B2). */
const W = CORP_SERIES_DETAIL.vid0928.earlyRedemption!;
const SER = CORP_SERIES.find((x) => x.id === 'vid0928')!;

/**
 * Notki i ostrzeżenia — od najsłabszego do najmocniejszego:
 *
 * - **Przypis** (`Footnote`) — zwykły tekst muted 13 px pod sekcją lub w szufladzie. Ryzyko inwestycyjne, źródło danych, data aktualizacji.
 * - **Notka** (`Note`, info) — szare tło. Wyjaśnienie, które warto przeczytać przed decyzją.
 * - **Notka ostrzegawcza** (`Note`, warn) — bursztyn. Ograniczenie lub konsekwencja, która zmienia decyzję.
 *   Opcjonalny tytuł w pierwszej linii.
 * - **Ostrzeżenie o zdarzeniu** (`Alert`) — bursztynowa karta z ikoną, nad sekcjami. Coś się wydarzyło na instrumencie klienta
 *   (np. ogłoszony wcześniejszy wykup).
 *
 * Tekst 13 px / 20 px w każdym wariancie.
 */
const meta: Meta = { title: 'Podstawy/Notka i ostrzeżenia', parameters: { layout: 'padded' } };
export default meta;
type S = StoryObj;

const Szer = ({ children, w = 560 }: { children: ReactNode; w?: number }) => (
  <div style={{ width: w, display: 'flex', flexDirection: 'column', gap: 16 }}>{children}</div>
);

export const Przypis: S = {
  render: () => (
    <Szer>
      <Footnote>Inwestowanie w instrumenty finansowe wiąże się z ryzykiem utraty części lub całości zainwestowanych środków.</Footnote>
    </Szer>
  ),
};

export const Notka: S = {
  render: () => (
    <Szer>
      <Note className="ofNote--flush">Sprzedamy jednostki proporcjonalnie do składu strategii.</Note>
    </Szer>
  ),
};

export const NotkaOstrzegawcza: S = {
  name: 'Notka ostrzegawcza',
  render: () => (
    <Szer>
      <Note tone="warn" className="ofNote--flush">
        Propozycja nabycia trafia maksymalnie do 149 osób, dlatego miejsc jest mniej, a czas na odpowiedź krótszy niż przy emisji publicznej.
      </Note>
    </Szer>
  ),
};

export const NotkaZTytulem: S = {
  name: 'Notka z tytułem',
  render: () => (
    <Szer w={720}>
      <Note className="ofNote--flush" title="Z IKE nie wypłacisz środków tak jak z rachunku maklerskiego.">
        Zwykła wypłata przed 60. rokiem życia oznacza utratę ulgi podatkowej dla całego rachunku. Pełną wypłatę złożysz u opiekuna.
      </Note>
      <Note tone="warn" className="ofNote--flush" title="Wypłata częściowa nie jest dziś możliwa.">
        Po wypłacie minimum 20 000,00 PLN wartość strategii spadłaby poniżej 150 000,00 PLN. Możesz wypłacić całość — to zamyka strategię.
      </Note>
    </Szer>
  ),
};

/** Notka do zamknięcia — stała informacja na ekranie (zasady wypłaty z IKE/IKZE): ikona tonu i krzyżyk. Zamknięcie zapamiętane per rachunek. */
export const NotkaDoZamkniecia: S = {
  name: 'Notka do zamknięcia',
  render: () => {
    const [on, setOn] = useState(true);
    return (
      <Szer w={720}>
        {on ? (
          <Note tone="warn" className="ofNote--flush" title="Wypłata przed 60. rokiem życia oznacza utratę ulgi podatkowej." onClose={() => setOn(false)}>
            Wypłata transferowa przenosi środki do innej instytucji prowadzącej IKE bez utraty ulgi. Pełną wypłatę złożysz u opiekuna.
          </Note>
        ) : (
          <button type="button" className="btn" onClick={() => setOn(true)}>Pokaż ponownie</button>
        )}
      </Szer>
    );
  },
};

export const OstrzezenieOZdarzeniu: S = {
  name: 'Ostrzeżenie o zdarzeniu',
  render: () => (
    <Szer w={360}>
      <Alert title="Ogłoszono wcześniejszy wykup" kind={W.kind}>
        <p className="serAlert__text">
          {W.count} szt. · {kwota(W.amount, 'PLN')} zostanie wykupione {W.date}. Pozostałe {W.remaining} szt. pozostaje do pierwotnego terminu {SER.maturity}.
        </p>
        <p className="serAlert__text">Zmiana jest już uwzględniona w wykresie zapadalności i w najbliższych zdarzeniach.</p>
      </Alert>
    </Szer>
  ),
};
