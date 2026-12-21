import type { Meta, StoryObj } from '@storybook/react';
import { useState, type ReactNode } from 'react';
import { AmountInput, RangeInput, SearchInput } from '../../src/components/Inputs';

/**
 * Input — pola formularzy.
 *
 * **Pole kwoty** — etykieta nad polem, waluta w polu po prawej, pod polem podpowiedź albo błąd
 * (błąd zastępuje podpowiedź, ramka czerwona). Przyjmuje cyfry, spacje i przecinek; po wyjściu
 * z pola formatuje do „1 234,50”. Fokus: ramka 1,5 px w kolorze tekstu.
 * Rozmiary: `md` 48 px — formularze na ekranie (Wypłata, Zapis); `lg` 56 px — formularze w modalu (Asset Management).
 *
 * **Wyszukiwarka** — pigułka z lupą: `plain` na tle karty filtrów, `bar` biała z cieniem w pasku nad tabelą.
 *
 * **Zakres od–do** — dwa małe pola w filtrach (panel Filtry w Ofercie).
 */
const meta: Meta = { title: 'Podstawy/Input', parameters: { layout: 'padded' } };
export default meta;
type S = StoryObj;

const Szer = ({ children }: { children: ReactNode }) => <div style={{ width: 420, display: 'flex', flexDirection: 'column', gap: 24 }}>{children}</div>;

export const Kwota: S = {
  name: 'Kwota',
  render: () => {
    const [v, setV] = useState('');
    return (
      <Szer>
        <AmountInput label="Kwota" value={v} onChange={setV} hint="Wolna gotówka: 140 366,00 PLN" />
      </Szer>
    );
  },
};

export const KwotaBlad: S = {
  name: 'Kwota — błąd',
  render: () => {
    const [v, setV] = useState('200 000,00');
    return (
      <Szer>
        <AmountInput label="Kwota" value={v} onChange={setV} error="Na rachunku Główny jest 140 366,00 PLN. Zmniejsz kwotę." />
      </Szer>
    );
  },
};

export const KwotaSzybkie: S = {
  name: 'Kwota — szybkie kwoty',
  render: () => {
    const [v, setV] = useState('');
    return (
      <Szer>
        <div className="cfForm">
          <AmountInput
            label="Kwota"
            value={v}
            onChange={setV}
            placeholder="10 000,00"
            chips={[
              { label: 'Minimum — 10 000', value: 10000 },
              { label: 'Cała wolna gotówka — 140 000', value: 140000 },
            ]}
          />
        </div>
      </Szer>
    );
  },
};

export const KwotaModal: S = {
  name: 'Kwota — w modalu (lg)',
  render: () => {
    const [v, setV] = useState('60 000,00');
    return (
      <Szer>
        <AmountInput size="lg" value={v} onChange={setV} hint="Minimalna dopłata: 50 000,00 PLN" />
        <AmountInput size="lg" value="168 746,00" readOnly ariaLabel="Kwota wypłaty" />
      </Szer>
    );
  },
};

export const Wyszukiwarka: S = {
  render: () => {
    const [a, setA] = useState('');
    const [b, setB] = useState('');
    return (
      <Szer>
        <div style={{ padding: 16, borderRadius: 16, background: 'var(--card-bg)' }}>
          <SearchInput value={a} onChange={setA} placeholder="Szukaj instrumentu" />
        </div>
        <div className="otBar" style={{ padding: 16, borderRadius: 16, background: 'var(--screen-bg)' }}>
          <SearchInput variant="bar" value={b} onChange={setB} placeholder="Szukaj emitenta lub serii" />
        </div>
      </Szer>
    );
  },
};

export const Zakres: S = {
  name: 'Zakres od–do',
  render: () => {
    const [r, setR] = useState<[string, string]>(['', '']);
    return (
      <Szer>
        <RangeInput label="Oprocentowanie (%)" from={r[0]} to={r[1]} onChange={(f, t) => setR([f, t])} />
      </Szer>
    );
  },
};

/** Liczba sztuk (`integer`): bez groszy, jednostka w polu po prawej — np. certyfikaty FIZ w żądaniu wykupu. */
export const LiczbaSztuk: S = {
  name: 'Liczba sztuk',
  render: () => {
    const [v, setV] = useState('');
    return (
      <Szer>
        <AmountInput size="lg" integer currency="szt." placeholder="0" value={v} onChange={setV} hint="Masz 120 szt." chips={[{ label: 'Wszystkie — 120 szt.', value: 120 }]} />
      </Szer>
    );
  },
};
