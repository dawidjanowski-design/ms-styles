import type { Meta, StoryObj } from '@storybook/react';
import { useState } from 'react';
import { PickSelect, PickTiles, ToggleCard } from '../../src/components/ChoiceV10';

/**
 * **Wybór w formularzach** (`ChoiceV10`).
 *
 * **ToggleCard** — decyzja tak/nie, która zmienia zlecenie (Wypłać całość w AM): opis po lewej,
 * przełącznik po prawej, włączona karta z ramką 1,5 px. Zablokowana (`locked`): szare tło bez ramki,
 * przełącznik włączony i nieaktywny — powód stoi w notce nad kartą.
 *
 * **PickTiles** — wybór jednej z 2–3 opcji równej wagi, zwykle rachunku (skąd / dokąd): kafelki obok siebie
 * z ikoną, nazwą, numerem i stopką z tym, co decyduje o wyborze (czas realizacji, wolna gotówka).
 * Wybrany: ramka 1,5 px i grafitowy znacznik w prawym górnym rogu.
 *
 * **PickSelect** — wybór z dłuższej listy (fundusze w zleceniach FIO i żądaniu wykupu FIZ, rachunek przy wpłacie
 * i wypłacie gotówki): zwinięty do jednej karty z wybraną opcją (nazwa, opis, wartość) i strzałką. Lista otwiera się
 * jako dropdown nad treścią — okno nie zmienia wysokości i nic się nie przycina. U góry wyszukiwarka (nazwa i opis,
 * bez wielkości liter i polskich znaków), strzałki chodzą po wynikach, Enter wybiera, Esc zamyka samą listę.
 * Wybrana opcja z ptaszkiem, wartości pozostałych szare; opcja niedostępna (`off`) przygaszona; wartość jako opis
 * (`meta`) zwykłą wagą.
 */
const meta: Meta = { title: 'Podstawy/Wybór w formularzach', parameters: { layout: 'padded' } };
export default meta;
type S = StoryObj;

export const Przelacznik: S = {
  name: 'ToggleCard',
  render: () => {
    const [on, setOn] = useState(false);
    return (
      <div style={{ width: 520, display: 'flex', flexDirection: 'column', gap: 12 }}>
        <ToggleCard checked={on} onChange={setOn} label="Wypłać całość — 168 746,00 PLN" sub="Zamyka strategię i sprzedaje wszystkie jednostki" />
        <ToggleCard checked locked onChange={() => {}} label="Wypłać całość — 168 746,00 PLN" sub="Zamyka strategię i sprzedaje wszystkie jednostki" />
      </div>
    );
  },
};

export const DwaRachunki: S = {
  name: 'PickTiles — dokąd wypłacić',
  render: () => {
    const [v, setV] = useState('glowny');
    return (
      <div style={{ width: 520 }}>
        <PickTiles
          label="Na który rachunek"
          value={v}
          onChange={setV}
          options={[
            { id: 'glowny', icon: 'konto', name: 'Rachunek główny', sub: '00-00-006858', foot: 'Od razu po wycenie' },
            { id: 'bank', icon: 'bank', name: 'mBank · rachunek z umowy', sub: '1140 0000 0000 0000 0000 4821', foot: 'Do 2 dni roboczych' },
          ]}
        />
      </div>
    );
  },
};

export const TrzyRachunki: S = {
  name: 'PickTiles — skąd dopłacić',
  render: () => {
    const [v, setV] = useState('glowny');
    return (
      <div style={{ width: 600 }}>
        <PickTiles
          label="Z którego rachunku"
          value={v}
          onChange={setV}
          options={[
            { id: 'glowny', icon: 'konto', name: 'Główny', sub: '00-00-006858', foot: 'Wolne 140 366,00 PLN' },
            { id: 'emisje', icon: 'konto', name: 'Na emisje', sub: '00-00-007432', foot: 'Wolne 47 491,00 PLN' },
            { id: 'oki', icon: 'konto', name: 'OKI', sub: '00-00-009120', foot: 'Wolne 114 600,00 PLN' },
          ]}
        />
      </div>
    );
  },
};

export const Fundusz: S = {
  name: 'PickSelect — fundusz (w oknie)',
  render: () => {
    const [v, setV] = useState('gen-g');
    return (
      <div className="corpCard" style={{ width: 560, padding: 20, minHeight: 420 }}>
        <PickSelect
          label="Fundusz"
          search="Szukaj funduszu"
          empty="Brak funduszy pasujących do"
          value={v}
          onChange={setV}
          options={[
            { id: 'gen-g', name: 'Generali Obligacji Uniwersalny', sub: 'Główny · 4 206,100 j.', value: '420 610,00 PLN' },
            { id: 'gen-i', name: 'Generali Obligacji Uniwersalny', sub: 'IKE · 500,000 j.', value: '50 000,00 PLN' },
            { id: 'skv', name: 'Skarbiec Value', sub: 'IKE · 466,667 j.', value: '70 000,00 PLN' },
            { id: 'qok', name: 'Quercus Ochrony Kapitału', sub: 'OKI · 312,500 j.', value: '30 000,00 PLN' },
            { id: 'inv', name: 'Investor Obligacji', sub: 'Główny · 148,148 j.', value: '20 000,00 PLN' },
          ]}
        />
      </div>
    );
  },
};

export const Rachunek: S = {
  name: 'PickSelect — rachunek (wpłata gotówki)',
  render: () => {
    const [v, setV] = useState('glowny');
    return (
      <div style={{ width: 760, minHeight: 380 }}>
        <PickSelect
          label="Rachunek"
          search="Szukaj rachunku"
          empty="Brak rachunków pasujących do"
          value={v}
          onChange={setV}
          options={[
            { id: 'glowny', name: 'Główny · 00-00-006858', sub: 'wolna gotówka 140 366,00 PLN', value: 'numer do wpłat …0068 5801', meta: true },
            { id: 'emisje', name: 'Na emisje · 00-00-007432', sub: 'wolna gotówka 47 491,00 PLN', value: 'numer do wpłat …0074 3201', meta: true },
            { id: 'oki', name: 'OKI · 00-00-009120', sub: 'wolna gotówka 0,00 PLN', value: 'numer do wpłat …0091 2001', meta: true, off: true },
            { id: 'ike', name: 'IKE · 00-00-007431', sub: 'wolna gotówka 46 237,00 PLN · limit wpłat: pozostało 10 000,00 PLN', value: 'numer do wpłat …0074 3101', meta: true },
          ]}
        />
      </div>
    );
  },
};
