import type { Meta, StoryObj } from '@storybook/react';
import { useState } from 'react';
import { GroupTableV10, type GroupItem, type GroupRow } from '../../src/components/GroupTableV10';

/**
 * Tabela z grupami (`GroupTableV10`): wiersz grupy zbiera pozycje (suma, średnia, liczba)
 * i rozwija się do nich. Stopka karty to wiersz „Razem”.
 *
 * - Kolumny: tytuł (nazwa + szara linia), kolumny parametrów, wartość, wynik (procent, pod spodem kwota), strzałka.
 * - Szerokości kolumn w `cols` (grid-template-columns), gdy parametrów jest inna liczba niż dwa.
 * - Otwarte grupy trzyma ekran (`open`, `onToggle`). „Rozwiń wszystkie” jest w nagłówku sekcji, nie w karcie.
 * - Pozycja może prowadzić dalej (`onOpen`): cały wiersz jest linkiem, hover podświetla tło.
 * - Telefon: lista — tytuł i wartość w pierwszej linii, `meta` (skrót parametrów) i wynik w drugiej, `meta2` w trzeciej.
 *
 * Używają: Struktura portfela FIO (klasy aktywów → fundusze), Struktura portfela FIZ (fundusz → serie certyfikatów),
 * ekran funduszu FIO (rachunki → nabycia).
 */
const meta: Meta = { title: 'Dane/Tabela z grupami', parameters: { layout: 'padded' } };
export default meta;
type S = StoryObj;

const TELEFON = {
  layout: 'fullscreen',
  viewport: {
    viewports: { telefon: { name: 'Telefon 390', styles: { width: '390px', height: '844px' }, type: 'mobile' } },
    defaultViewport: 'telefon',
  },
};

const fundusz = (key: string, title: string, sub: string, sri: string, udzial: string, value: string, proc: string, kwota: string): GroupRow => ({
  key,
  title,
  sub,
  cells: [sri, udzial],
  meta: `${sri} · ${udzial}`,
  value,
  res: { main: proc, sub: kwota },
  onOpen: () => {},
});

const KLASY: GroupItem[] = [
  {
    key: 'Akcyjne',
    title: 'Akcyjne',
    sub: '1 fundusz',
    cells: ['SRI 6', '11,9%'],
    meta: '1 fundusz · SRI 6 · 11,9%',
    value: '70 000,00 PLN',
    res: { main: '+4,3%', sub: '+2 900,00 PLN' },
    rows: [fundusz('skarbiec', 'Skarbiec Value', 'Skarbiec TFI · IKE', 'SRI 6', '11,9%', '70 000,00 PLN', '+4,3%', '+2 900,00 PLN')],
  },
  {
    key: 'Mieszane',
    title: 'Mieszane',
    sub: '1 fundusz',
    cells: ['SRI 3', '5,1%'],
    meta: '1 fundusz · SRI 3 · 5,1%',
    value: '30 000,00 PLN',
    res: { main: '+3,4%', sub: '+1 000,00 PLN' },
    rows: [fundusz('quercus', 'Quercus Ochrony Kapitału', 'Quercus TFI · OKI', 'SRI 3', '5,1%', '30 000,00 PLN', '+3,4%', '+1 000,00 PLN')],
  },
  {
    key: 'Dłużne',
    title: 'Dłużne',
    sub: '2 fundusze',
    cells: ['SRI 2', '83,1%'],
    meta: '2 fundusze · SRI 2 · 83,1%',
    value: '490 610,00 PLN',
    res: { main: '+3,5%', sub: '+16 560,00 PLN' },
    rows: [
      fundusz('generali', 'Generali Obligacji Uniwersalny', 'Generali Investments TFI · Główny, IKE', 'SRI 2', '79,7%', '470 610,00 PLN', '+3,5%', '+16 020,00 PLN'),
      fundusz('investor', 'Investor Obligacji USD', 'Investors TFI · Główny', 'SRI 2', '3,4%', '20 000,00 PLN', '+2,8%', '+540,00 PLN'),
    ],
  },
];
const RAZEM: GroupRow = { key: 'razem', title: 'Razem', cells: ['SRI 2,5', '100,0%'], meta: 'SRI 2,5 · 100,0%', value: '590 610,00 PLN', res: { main: '+3,6%', sub: '+20 460,00 PLN' } };

function Klasy({ start = [] as string[] }) {
  const [open, setOpen] = useState<string[]>(start);
  const wszystkie = open.length === KLASY.length;
  return (
    <section className="corpSection" style={{ maxWidth: 1180 }}>
      <div className="corpSection__head">
        <div className="corpSection__text">
          <h2 className="sectionTitle">Struktura portfela</h2>
          <span className="corpNote">według klasy aktywów</span>
        </div>
        <div className="corpSection__actions">
          <button type="button" className="btn" onClick={() => setOpen(wszystkie ? [] : KLASY.map((g) => g.key))}>
            {wszystkie ? 'Zwiń wszystkie' : 'Rozwiń wszystkie'}
          </button>
        </div>
      </div>
      <GroupTableV10
        head={['Klasa / fundusz', 'Ryzyko', 'Udział', 'Wartość bieżąca', 'Wynik 12M']}
        groups={KLASY}
        sum={RAZEM}
        open={open}
        onToggle={(k) => setOpen((o) => (o.includes(k) ? o.filter((x) => x !== k) : [...o, k]))}
      />
    </section>
  );
}

/** Klasy aktywów → fundusze (Struktura portfela FIO). Na start zwinięte; wiersz klasy pokazuje średnie ryzyko, udział, sumę i wynik grupy. */
export const KlasyAktywow: S = { name: 'Klasy aktywów → fundusze', render: () => <Klasy /> };

/** Ta sama tabela po „Rozwiń wszystkie”: pozycje wcięte, na jaśniejszym tle; wiersz funduszu prowadzi do ekranu funduszu. */
export const Rozwinieta: S = { name: 'Rozwinięta', render: () => <Klasy start={KLASY.map((g) => g.key)} /> };

/** Rachunki → nabycia (ekran funduszu): trzy kolumny parametrów, szerokości w `cols`; pozycja ma numer zlecenia w szarej linii, na telefonie w trzeciej linii (`meta2`). */
export const RachunkiNabycia: S = {
  name: 'Rachunki → nabycia (trzy parametry)',
  render: function Render() {
    const [open, setOpen] = useState<string[]>(['Główny']);
    const nab = (nr: string, data: string, wycena: string, jedn: string, cena: string, wartosc: string, proc: string, kwota: string): GroupRow => ({
      key: nr,
      title: `Nabycie ${data}`,
      sub: `Zlecenie ${nr}`,
      cells: [wycena, jedn, cena],
      meta: `${jedn} po ${cena}`,
      meta2: `Zlecenie ${nr} · wycena ${wycena}`,
      value: wartosc,
      res: { main: proc, sub: kwota },
    });
    return (
      <div style={{ maxWidth: 1180 }}>
        <GroupTableV10
          className="fundReg"
          cols="minmax(0, 1fr) 110px 130px 130px 150px 150px 16px"
          head={['Rachunek / nabycie', 'Data wyceny', 'Jednostki', 'Cena nabycia', 'Wartość bieżąca', 'Wynik od zakupu']}
          open={open}
          onToggle={(k) => setOpen((o) => (o.includes(k) ? o.filter((x) => x !== k) : [...o, k]))}
          groups={[
            {
              key: 'Główny',
              title: 'Główny',
              sub: '2 nabycia · od 16.01.2025',
              cells: [null, '3 706,100 j.', '95,42 PLN'],
              meta: '2 nabycia · 3 706,100 j.',
              value: '370 610,00 PLN',
              res: { main: '+4,8%', sub: '+16 941,96 PLN' },
              rows: [
                nab('ZL/2025/001482', '15.01.2025', '16.01.2025', '3 000,000 j.', '95,20 PLN', '300 000,00 PLN', '+5,0%', '+14 400,00 PLN'),
                nab('ZL/2025/006913', '12.05.2025', '13.05.2025', '706,100 j.', '96,40 PLN', '70 610,00 PLN', '+3,7%', '+2 541,96 PLN'),
              ],
            },
            {
              key: 'IKE',
              title: 'IKE',
              sub: '1 nabycie · od 13.04.2026',
              cells: [null, '500,000 j.', '100,00 PLN'],
              meta: '1 nabycie · 500,000 j.',
              value: '50 000,00 PLN',
              res: { main: '0,0%', sub: '0,00 PLN' },
              rows: [nab('ZL/2026/004207', '10.04.2026', '13.04.2026', '500,000 j.', '100,00 PLN', '50 000,00 PLN', '0,0%', '0,00 PLN')],
            },
          ]}
          sum={{ key: 'razem', title: 'Razem', cells: [null, '4 206,100 j.', '96,02 PLN'], meta: '4 206,100 j. · śr. 96,02 PLN', value: '420 610,00 PLN', res: { main: '+4,2%', sub: '+16 941,96 PLN' } }}
        />
      </div>
    );
  },
};

/** Fundusz → serie certyfikatów (Struktura portfela FIZ): cztery kolumny parametrów, komórka w dwóch liniach (`fioGrp__stack`: wycena z datą, wykup z częstotliwością); seria ma własną cenę nabycia i wynik. */
export const FunduszSerie: S = {
  name: 'Fundusz → serie (FIZ, komórki w dwóch liniach)',
  render: function Render() {
    const [open, setOpen] = useState<string[]>(['fok']);
    const stos = (a: string, b: string) => (
      <span className="fioGrp__stack">
        {a}
        <span className="fioGrp__sub">{b}</span>
      </span>
    );
    const seria = (key: string, nazwa: string, data: string, szt: string, cena: string, wartosc: string, proc: string, kwota: string): GroupRow => ({
      key,
      title: nazwa,
      sub: `nabyta ${data}`,
      cells: [szt, cena, '1 432,20 PLN', null],
      meta: `${szt} po ${cena}`,
      value: wartosc,
      res: { main: proc, sub: kwota },
    });
    return (
      <div style={{ maxWidth: 1180 }}>
        <GroupTableV10
          className="fizGrp"
          cols="minmax(0, 1fr) 90px 120px 130px 120px 140px 130px 16px"
          head={['Fundusz / seria', 'Certyfikaty', 'Cena nabycia', 'Wycena certyfikatu', 'Najbliższy wykup', 'Wartość bieżąca', 'Wynik od zakupu']}
          open={open}
          onToggle={(k) => setOpen((o) => (o.includes(k) ? o.filter((x) => x !== k) : [...o, k]))}
          groups={[
            {
              key: 'fok',
              title: 'Fundusz Obligacji Korporacyjnych FIZ',
              sub: 'serie B i D · Główny',
              cells: ['120 szt.', stos('1 282,20 PLN', 'średnio'), stos('1 432,20 PLN', '30.09.2026'), stos('31.12.2026', 'co kwartał')],
              meta: '120 szt. · wykup 31.12.2026',
              value: '171 864,00 PLN',
              res: { main: '+11,7%', sub: '+18 000,00 PLN' },
              rows: [
                seria('b', 'Seria B', '15.03.2024', '70 szt.', '1 250,00 PLN', '100 254,00 PLN', '+14,6%', '+12 754,00 PLN'),
                seria('d', 'Seria D', '10.10.2025', '50 szt.', '1 327,28 PLN', '71 610,00 PLN', '+7,9%', '+5 246,00 PLN'),
              ],
            },
          ]}
          sum={{ key: 'razem', title: 'Razem', cells: ['120 szt.', null, null, null], meta: '1 fundusz · 120 szt.', value: '171 864,00 PLN', res: { main: '+11,7%', sub: '+18 000,00 PLN' } }}
        />
      </div>
    );
  },
};

/** Telefon: lista — nazwa i wartość, pod spodem skrót parametrów i wynik w procentach. */
export const Telefon: S = {
  name: 'Telefon',
  tags: ['!autodocs'],
  parameters: TELEFON,
  render: () => (
    <div className="fioScreen" style={{ padding: 16 }}>
      <Klasy start={['Dłużne']} />
    </div>
  ),
};
