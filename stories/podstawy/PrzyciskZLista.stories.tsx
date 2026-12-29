import type { Meta, StoryObj } from '@storybook/react';
import { MenuButtonV10 } from '../../src/components/MenuButtonV10';
import { Download } from '../../src/icons/Feather';

/**
 * Przycisk z listą akcji (`MenuButtonV10`): kilka akcji tego samego rodzaju pod jednym przyciskiem,
 * zamiast rzędu przycisków obok siebie.
 *
 * - Lista otwiera się nad treścią (strona się nie przesuwa), zamyka kliknięcie obok i Esc.
 * - `primary` tylko dla głównej akcji ekranu (jeden grafitowy przycisk na ekran).
 * - W sekcji przycisk stoi w nagłówku sekcji, nie w karcie.
 * - Telefon: przycisk na całą szerokość, lista pod nim na tę samą szerokość.
 */
const meta: Meta = { title: 'Podstawy/Przycisk z listą', parameters: { layout: 'padded' } };
export default meta;
type S = StoryObj;

/** Główna akcja ekranu funduszy otwartych: nabycie albo odkupienie jednostek. */
export const NoweZlecenie: S = {
  name: 'Nowe zlecenie (główny)',
  render: () => (
    <div style={{ minHeight: 200, display: 'flex', alignItems: 'flex-start', justifyContent: 'flex-end', maxWidth: 520 }}>
      <MenuButtonV10
        primary
        label="Nowe zlecenie"
        className="zlecMenu"
        items={[
          { key: 'nabycie', label: 'Kup jednostki' },
          { key: 'odkupienie', label: 'Zleć odkupienie' },
        ]}
      />
    </div>
  ),
};

/** Dokumenty funduszu w nagłówku sekcji „O funduszu”: ikona pobierania przy każdej pozycji. */
export const Dokumenty: S = {
  name: 'Dokumenty (drugorzędny, z ikonami)',
  render: () => (
    <div style={{ minHeight: 260, display: 'flex', alignItems: 'flex-start', justifyContent: 'flex-end', maxWidth: 520 }}>
      <MenuButtonV10
        label="Dokumenty"
        icon={<Download size={14} />}
        className="docsMenu"
        items={['Kluczowe informacje (KID)', 'Karta funduszu', 'Prospekt informacyjny', 'Polityka wypłaty dochodów'].map((d) => ({
          key: d,
          label: d,
          icon: <Download size={14} />,
        }))}
      />
    </div>
  ),
};
