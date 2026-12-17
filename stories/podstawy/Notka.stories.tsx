import type { Meta, StoryObj } from '@storybook/react';
import type { ReactNode } from 'react';
import { Alert, Footnote, Note } from '../../src/components/Note';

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
      <Note className="amNote">Sprzedamy jednostki proporcjonalnie do składu strategii.</Note>
    </Szer>
  ),
};

export const NotkaOstrzegawcza: S = {
  name: 'Notka ostrzegawcza',
  render: () => (
    <Szer>
      <Note tone="warn" className="amNote">
        Propozycja nabycia trafia maksymalnie do 149 osób, dlatego miejsc jest mniej, a czas na odpowiedź krótszy niż przy emisji publicznej.
      </Note>
    </Szer>
  ),
};

export const NotkaZTytulem: S = {
  name: 'Notka z tytułem',
  render: () => (
    <Szer w={720}>
      <Note className="amNote" title="Z IKE nie wypłacisz środków tak jak z rachunku maklerskiego.">
        Zwykła wypłata przed 60. rokiem życia oznacza utratę ulgi podatkowej dla całego rachunku. Pełną wypłatę złożysz u opiekuna.
      </Note>
      <Note tone="warn" className="amNote" title="Wypłata częściowa nie jest dziś możliwa.">
        Po wypłacie minimum 20 000,00 PLN wartość strategii spadłaby poniżej 150 000,00 PLN. Możesz wypłacić całość — to zamyka strategię.
      </Note>
    </Szer>
  ),
};

export const OstrzezenieOZdarzeniu: S = {
  name: 'Ostrzeżenie o zdarzeniu',
  render: () => (
    <Szer w={360}>
      <Alert title="Ogłoszono wcześniejszy wykup" kind="Wykup częściowy na żądanie emitenta">
        <p className="serAlert__text">40 szt. · 40 000,00 PLN zostanie wykupione 15.01.2027. Pozostałe 60 szt. pozostaje do pierwotnego terminu 15.07.2028.</p>
        <p className="serAlert__text">Zmiana jest już uwzględniona w wykresie zapadalności i w najbliższych zdarzeniach.</p>
      </Alert>
    </Szer>
  ),
};
