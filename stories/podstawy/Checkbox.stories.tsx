import type { Meta, StoryObj } from '@storybook/react';
import { useState } from 'react';
import { Checkbox, Switch } from '../../src/components/Checkbox';

/**
 * **Checkbox** — kwadrat 18 px, zaznaczony: grafit z białym ptaszkiem. Trzy układy:
 * - `menu` — wiersz w menu (filtr rachunków, wybór kolumn tabeli), hover na tle, opis w drugiej linii;
 * - `inline` — kwadrat z etykietą (panel Filtry w Ofercie);
 * - `card` — karta z ramką i opisem, gdy zaznaczenie zmienia zlecenie (Wypłać całość w AM).
 *   Zablokowany: przygaszony kwadrat, tekst bez zmian.
 *
 * **Przełącznik** (`Switch`) — ustawienie działające od razu, bez „Zapisz” (automatyczny transfer nadwyżki na OKI).
 * 44 × 26 px, włączony: grafit.
 */
const meta: Meta = { title: 'Podstawy/Checkbox i przełącznik', parameters: { layout: 'padded' } };
export default meta;
type S = StoryObj;

export const Menu: S = {
  render: () => {
    const [on, setOn] = useState(['glowny', 'emisje']);
    const opcje = [
      ['glowny', 'Główny', '00-00-006858'],
      ['emisje', 'Na emisje', '00-00-007432'],
      ['oki', 'OKI', '00-00-009120'],
    ];
    return (
      <div className="acctFilter__menu" style={{ position: 'static' }} role="group" aria-label="Filtruj po rachunkach">
        {opcje.map(([id, n, nr]) => (
          <Checkbox key={id} variant="menu" checked={on.includes(id)} onChange={(v) => setOn((o) => (v ? [...o, id] : o.filter((x) => x !== id)))} label={n} sub={nr} />
        ))}
      </div>
    );
  },
};

export const Inline: S = {
  render: () => {
    const [on, setOn] = useState(false);
    return <Checkbox checked={on} onChange={setOn} label="Tylko z obrotem na ostatniej sesji" />;
  },
};

export const Karta: S = {
  render: () => {
    const [on, setOn] = useState(false);
    return (
      <div style={{ width: 520, display: 'flex', flexDirection: 'column', gap: 12 }}>
        <Checkbox variant="card" checked={on} onChange={setOn} label="Wypłać całość — 168 746,00 PLN" sub="Zamyka strategię i sprzedaje wszystkie jednostki" />
        <Checkbox variant="card" checked disabled onChange={() => {}} label="Wypłać całość — 168 746,00 PLN" sub="Zamyka strategię i sprzedaje wszystkie jednostki" />
      </div>
    );
  },
};

export const Przelacznik: S = {
  name: 'Przełącznik',
  render: () => {
    const [on, setOn] = useState(true);
    return (
      <div className="acctCard okiTr" style={{ width: 640 }}>
        <div className="okiTr__top">
          <span className="okiTr__text">
            <span className="okiTr__title">
              {on ? 'Funkcja włączona' : 'Funkcja wyłączona'}
              <span className={`okiTr__badge ${on ? 'is-on' : ''}`}>{on ? 'działa' : 'nie działa'}</span>
            </span>
            <span className="okiTr__sub">Nadwyżkę gotówki ponad ustalony próg przenosimy z OKI na rachunek Główny.</span>
          </span>
          <Switch checked={on} onChange={setOn} label="Automatyczny transfer nadwyżki" />
        </div>
      </div>
    );
  },
};
