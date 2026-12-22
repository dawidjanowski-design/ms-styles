import type { Meta, StoryObj } from '@storybook/react';
import { useState } from 'react';
import { PickList, PickTiles, ToggleCard } from '../../src/components/ChoiceV10';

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
 * **PickList** — wybór z dłuższej listy lub opcji z długim opisem (fundusze w żądaniu wykupu i zleceniach FIO):
 * wiersze na jednej szarej podkładce z kreskami między nimi, bez ramek (żeby nie udawały pól formularza).
 * Wybrany wiersz wyskakuje jako biała karta z lekkim cieniem i znacznikiem z ptaszkiem po prawej;
 * wartość wybranego grafitowa, pozostałych szara. Wariant `onPage` (lista wprost na tle ekranu, np. wybór rachunku
 * przy wpłacie i wypłacie gotówki): podkładka o ton ciemniejsza od tła; opcja niedostępna (`off`) przygaszona,
 * wartość jako opis (`meta`) zwykłą wagą.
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

export const Lista: S = {
  name: 'PickList — fundusz',
  render: () => {
    const [v, setV] = useState('gen-g');
    return (
      <div className="corpCard" style={{ width: 560, padding: 20 }}>
        <PickList
          label="Fundusz"
          value={v}
          onChange={setV}
          options={[
            { id: 'gen-g', name: 'Generali Obligacji Uniwersalny', sub: 'Główny · 4 206,100 j.', value: '420 610,00 PLN' },
            { id: 'gen-i', name: 'Generali Obligacji Uniwersalny', sub: 'IKE · 500,000 j.', value: '50 000,00 PLN' },
            { id: 'skv', name: 'Skarbiec Value', sub: 'IKE · 466,667 j.', value: '70 000,00 PLN' },
            { id: 'qok', name: 'Quercus Ochrony Kapitału', sub: 'OKI · 312,500 j.', value: '30 000,00 PLN' },
          ]}
        />
      </div>
    );
  },
};

export const ListaNaEkranie: S = {
  name: 'PickList — na tle ekranu (wypłata gotówki)',
  render: () => {
    const [v, setV] = useState('glowny');
    return (
      <div style={{ width: 760 }}>
        <PickList
          onPage
          label="Rachunek"
          value={v}
          onChange={setV}
          options={[
            { id: 'glowny', name: 'Główny · 00-00-006858', sub: 'dostępne 140 366,00 PLN' },
            { id: 'emisje', name: 'Na emisje · 00-00-007432', sub: 'dostępne 47 491,00 PLN' },
            { id: 'oki', name: 'OKI · 00-00-009120', sub: 'dostępne 0,00 PLN', off: true },
            { id: 'ike', name: 'IKE · 00-00-007431', sub: 'dostępne 46 237,00 PLN', value: 'numer do wpłat …0074 3101', meta: true },
          ]}
        />
      </div>
    );
  },
};
