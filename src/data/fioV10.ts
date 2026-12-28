/* Fundusze Inwestycyjne Otwarte (nr 13) — dane ekranu klasy (wireframe B06 w Figmie).

   Z danych prototypu: wartosc klasy 590 610 PLN i udzial 13,7% (legenda Portfela),
   Generali Obligacji Uniwersalny 420 610 PLN na Glownym i 50 000 PLN na IKE, Skarbiec
   Value 70 000 PLN na IKE (accountV10), odkupienie Skarbiec Konserwatywny 18.06.2026
   +83 720 PLN, nabycia 15.09, 01.07 i 10.04.2026 (accountV10), zlecenie nabycia
   Quercus Ochrony Kapitalu 19.11 za 12 000 PLN z IKE (cashV10), wynik 12M +24 180 PLN
   i IRR 12M 4,28% (karta klasy).

   ZALOZENIA SZKICU (do potwierdzenia z DMMS):
   - Quercus Ochrony Kapitalu na OKI (30 000 PLN) i Investor Obligacji na Glownym
     (20 000 PLN) — dopelniaja wartosc klasy do 590 610 PLN;
   - ceny jednostek i liczba jednostek (3 miejsca po przecinku);
   - wynik 12M = zmiana wyceny posiadanych jednostek 20 460 PLN (rozbita na fundusze)
     + zrealizowany przy odkupieniu Skarbiec Konserwatywny 3 720 PLN;
   - jednostki wyceniane codziennie, ostatnia wycena 19.11.2026 (dzien przed stanem);
   - TFI, klasa aktywow i SRI funduszy (Quercus Ochrony Kapitalu jako mieszany, zeby pokazac
     trzy klasy z rozmowy z T. Milkosiem 28.12.2026). */

export type FioFund = {
  id: string;
  name: string;
  /** fundusz parasolowy / TFI */
  umbrella: string;
  accounts: { name: string; units: number; value: number }[];
  /** wycena jednostki, PLN */
  price: number;
  result12m: number;
  /** towarzystwo funduszy inwestycyjnych */
  tfi: string;
  /** klasa aktywow (grupowanie w Ekspozycji i Strukturze portfela) */
  klasa: FioKlasa;
  /** wskaznik ryzyka SRI z KID, 1–7 */
  sri: number;
  /** waluta funduszu; kwoty w danych zawsze w PLN, w widoku waluty przeliczane kursem */
  waluta?: 'PLN' | 'USD';
  /** fundusz wyplacajacy dywidende na rachunek: wyplacone i data najblizszej */
  dywidendy?: { wyplacone: { date: string; kwota: number }[]; najblizsza?: string };
};

export type FioKlasa = 'Akcyjne' | 'Mieszane' | 'Dłużne';
export const FIO_KLASY: FioKlasa[] = ['Akcyjne', 'Mieszane', 'Dłużne'];

export const FIO_PRICE_DATE = '19.11.2026';

export const FIO_FUNDS: FioFund[] = [
  {
    id: 'generali',
    name: 'Generali Obligacji Uniwersalny',
    umbrella: 'Esaliens Parasol FIO',
    accounts: [
      { name: 'Główny', units: 4206.1, value: 420610 },
      { name: 'IKE', units: 500, value: 50000 },
    ],
    price: 100,
    result12m: 16020,
    tfi: 'Generali Investments TFI',
    klasa: 'Dłużne',
    sri: 2,
  },
  { id: 'skarbiec', name: 'Skarbiec Value', umbrella: 'Skarbiec FIO', accounts: [{ name: 'IKE', units: 466.667, value: 70000 }], price: 150, result12m: 2900, tfi: 'Skarbiec TFI', klasa: 'Akcyjne', sri: 6,
    /* ZALOZENIE SZKICU: dywidenda wyplacana na rachunek (rozmowa z T. Milkosiem 28.12.2026). */
    dywidendy: { wyplacone: [{ date: '15.10.2026', kwota: 1050 }], najblizsza: '15.04.2027' } },
  { id: 'quercus', name: 'Quercus Ochrony Kapitału', umbrella: 'Quercus Parasolowy SFIO', accounts: [{ name: 'OKI', units: 312.5, value: 30000 }], price: 96, result12m: 1000, tfi: 'Quercus TFI', klasa: 'Mieszane', sri: 3 },
  { id: 'investor', name: 'Investor Obligacji USD', umbrella: 'Investor Parasol FIO', accounts: [{ name: 'Główny', units: 148.148, value: 20000 }], price: 135, result12m: 540, tfi: 'Investors TFI', klasa: 'Dłużne', sri: 2, waluta: 'USD' },
];

export const fioValue = (f: FioFund) => f.accounts.reduce((a, x) => a + x.value, 0);
export const fioUnits = (f: FioFund) => f.accounts.reduce((a, x) => a + x.units, 0);

export const FIO_SUMMARY = { share: '13,7% wartości całego portfela' };

/* Przelacznik walut jak w obligacjach (rozmowa z T. Milkosiem 28.12.2026): Investor Obligacji
   rozliczany w USD, reszta w PLN, EUR pusta. ZALOZENIE SZKICU: kurs USD z dnia wyceny i stopy
   zwrotu w widokach jednowalutowych — do podmiany na dane z systemu. */
export const FIO_KURS = { PLN: 1, USD: 4 } as const;
/* Stopa zwrotu na funduszach juz sprzedanych (Skarbiec Konserwatywny, z pozycji zamknietych). */
export const FIO_IRR_SPRZEDANE = '+3,26%';
export const FIO_IRR_WALUTY = { PLN: '+4,31%', USD: '+2,77%' } as const;
export const fioWaluta = (f: FioFund) => f.waluta ?? 'PLN';

export const FIO_RESULT = {
  value: '+24 180,00 PLN',
  irr: '+4,28%',
  parts: [
    { label: 'Zmiana wyceny jednostek', value: '+20 460,00 PLN' },
    { label: 'Zrealizowany przy odkupieniach', value: '+3 720,00 PLN' },
  ],
};

/* Zmiana wyceny posiadanych jednostek miesiac po miesiacu (12M) — do wykresu w Analizie.
   ZALOZENIE SZKICU: rozklad 20 460 PLN na miesiace (bez wplat i odkupien). */
export const FIO_GAIN_12M: { label: string; value: number }[] = [
  { label: 'XII 2025', value: 1720 },
  { label: 'I 2026', value: 1970 },
  { label: 'II 2026', value: 1670 },
  { label: 'III 2026', value: 1490 },
  { label: 'IV 2026', value: 2130 },
  { label: 'V 2026', value: 1840 },
  { label: 'VI 2026', value: 1070 },
  { label: 'VII 2026', value: 1890 },
  { label: 'VIII 2026', value: 1940 },
  { label: 'IX 2026', value: 1910 },
  { label: 'X 2026', value: 1410 },
  { label: 'XI 2026', value: 1420 },
];

export type FioOrder = { id: string; date: string; type: string; fund: string; account: string; amount: string; status: string };

/* Zlecenia zlozone, jeszcze bez wyceny (jednostki przydziela fundusz po dniu wyceny). */
export const FIO_ORDERS: FioOrder[] = [
  { id: 'z1', date: '19.11.2026', type: 'Zlecenie nabycia', fund: 'Quercus Ochrony Kapitału', account: 'IKE', amount: '−12 000,00 PLN', status: 'Środki zablokowane' },
];

export type FioOp = { id: string; date: string; type: string; instrument: string; account: string; amount: string; negative?: boolean; status: string };

export const FIO_OPS: FioOp[] = [
  { id: 'o1', date: '19.11.2026', type: 'Zlecenie nabycia', instrument: 'Quercus Ochrony Kapitału', account: 'IKE', amount: '−12 000,00 PLN', negative: true, status: 'Środki zablokowane' },
  { id: 'o6', date: '15.10.2026', type: 'Wypłata dywidendy', instrument: 'Skarbiec Value', account: 'IKE', amount: '+1 050,00 PLN', status: 'Rozliczone' },
  { id: 'o2', date: '15.09.2026', type: 'Nabycie jednostek', instrument: 'Generali Obligacji Uniwersalny · 500,000 j.', account: 'Główny', amount: '−50 000,00 PLN', negative: true, status: 'Rozliczone' },
  { id: 'o3', date: '01.07.2026', type: 'Nabycie jednostek', instrument: 'Skarbiec Value · 206,186 j.', account: 'IKE', amount: '−30 000,00 PLN', negative: true, status: 'Rozliczone' },
  { id: 'o4', date: '18.06.2026', type: 'Odkupienie jednostek', instrument: 'Skarbiec Konserwatywny · 640,000 j.', account: 'Główny', amount: '+83 720,00 PLN', status: 'Rozliczone' },
  { id: 'o5', date: '10.04.2026', type: 'Nabycie jednostek', instrument: 'Generali Obligacji Uniwersalny · 500,000 j.', account: 'IKE', amount: '−50 000,00 PLN', negative: true, status: 'Rozliczone' },
];

export const FIO_CLOSED = [
  { id: 'c1', name: 'Skarbiec Konserwatywny', sub: 'Skarbiec FIO · Główny', period: '01.2025 – 06.2026', periodSub: '1 rok 5 miesięcy', units: '640,000 j.', invested: '80 000,00 PLN', received: '83 720,00 PLN', result: '+3 720,00 PLN', irr: '3,26%' },
];

export const FIO_KONTA = [
  { id: 'glowny', name: 'Główny', number: '00-00-006858', meta: '2 fundusze' },
  { id: 'oki', name: 'OKI', number: '00-00-009120', meta: '1 fundusz' },
  { id: 'ike', name: 'IKE', number: '00-00-007431', meta: '2 fundusze' },
];

/* Analiza dla dluzszych okresow. Pierwsze jednostki FIO kupione w I 2025, wiec 24M
   (od XII 2024) i Od poczatku obejmuja te same miesiace z wynikiem; XII 2024 = 0.
   ZALOZENIE SZKICU: rozklad zmiany wyceny w 2025 (7 980 PLN) i stopa zwrotu 4,11%. */
export const FIO_GAIN_2025: { label: string; value: number }[] = [
  { label: 'I 2025', value: 420 },
  { label: 'II 2025', value: 560 },
  { label: 'III 2025', value: 610 },
  { label: 'IV 2025', value: 690 },
  { label: 'V 2025', value: 720 },
  { label: 'VI 2025', value: 650 },
  { label: 'VII 2025', value: 780 },
  { label: 'VIII 2025', value: 810 },
  { label: 'IX 2025', value: 860 },
  { label: 'X 2025', value: 900 },
  { label: 'XI 2025', value: 980 },
];
export const FIO_IRR_SINCE_START = '+4,11%';
export const FIO_REALIZED = 3720;
/* „Aktualnie posiadane” w Analizie: bez odkupionego Skarbiec Konserwatywny (zrealizowany
   3 720 PLN). ZALOZENIE SZKICU: stopy zwrotu samych posiadanych jednostek. */
export const FIO_IRR_HELD = { '12M': '+3,62%', 'dłużej': '+3,63%' } as const;
/* Krotkie okresy Analizy: 1M, 3M, 6M i od poczatku roku (rozmowa z T. Milkosiem 28.12.2026).
   ZALOZENIE SZKICU: stopy zwrotu dla tych okresow — do podmiany na wyliczenia z systemu. */
export const FIO_IRR_KROTKIE = {
  wszystkie: { '1M': '+3,41%', '3M': '+3,52%', '6M': '+3,71%', YTD: '+3,66%' },
  posiadane: { '1M': '+3,41%', '3M': '+3,52%', '6M': '+3,58%', YTD: '+3,60%' },
} as const;

/* Srednie ryzyko portfela: SRI funduszy wazone ich wartoscia (rozmowa z T. Milkosiem 28.12.2026). */
export const fioSriSrednie = (funds: FioFund[]) => {
  const suma = funds.reduce((a, f) => a + fioValue(f), 0);
  return suma ? funds.reduce((a, f) => a + f.sri * fioValue(f), 0) / suma : 0;
};
