/* Ekran funduszu FIO (nr 13) — dane szczegolow: nabycia z numerem zlecenia i data wyceny,
   wycena jednostki miesiac po miesiacu (wykres z momentami zakupu) i dane produktu.
   Wejscie z wiersza funduszu w Strukturze portfela (rozmowa z T. Milkosiem 28.12.2026:
   klient musi widziec, kiedy i po jakiej cenie kupil, oraz numer zlecenia).

   ZALOZENIA SZKICU (do potwierdzenia z DMMS):
   - nabycia sprzed XII 2025 i ich ceny dobrane tak, by liczba jednostek zgadzala sie
     z rejestrami w FIO_FUNDS, a nabycia z historii operacji (FIO_OPS) mialy te same daty i kwoty;
   - wycena jednostki miedzy dniami zakupu interpolowana, z lekkim falowaniem;
   - stopy zwrotu funduszu, benchmarki, oplaty i polityka inwestycyjna — przykladowe. */

export type FioNabycie = {
  /** numer zlecenia z systemu TFI */
  nr: string;
  /** data zlozenia zlecenia */
  date: string;
  /** dzien wyceny, po ktorej przydzielono jednostki */
  wycena: string;
  account: string;
  units: number;
  /** cena jednostki z dnia wyceny, PLN */
  price: number;
};

export type FioProdukt = {
  polityka: string;
  benchmark: string;
  stopy: { okres: string; fundusz: number; benchmark: number }[];
  oplata: string;
  minWplata: string;
  wycenaCzestosc: string;
  start: string;
  dokumenty: string[];
};

export type FioFundDetail = {
  nabycia: FioNabycie[];
  /** wycena jednostki na koniec miesiaca: I 2025 – XI 2026 (23 miesiace), PLN */
  ceny: number[];
  produkt: FioProdukt;
};

export const FIO_MIESIACE = [
  'I 2025', 'II 2025', 'III 2025', 'IV 2025', 'V 2025', 'VI 2025', 'VII 2025', 'VIII 2025', 'IX 2025', 'X 2025', 'XI 2025', 'XII 2025',
  'I 2026', 'II 2026', 'III 2026', 'IV 2026', 'V 2026', 'VI 2026', 'VII 2026', 'VIII 2026', 'IX 2026', 'X 2026', 'XI 2026',
];

/* Wycena miedzy punktami zaczepienia (indeks miesiaca -> cena): liniowo, z falowaniem,
   ktore znika w punktach zaczepienia — ceny w dniach zakupu sie zgadzaja. */
function ceny(punkty: [number, number][], fala: number): number[] {
  const out: number[] = [];
  for (let i = 0; i < FIO_MIESIACE.length; i++) {
    const j = punkty.findIndex(([m]) => m >= i);
    if (j <= 0) {
      out.push(punkty[Math.max(j, 0)][1]);
      continue;
    }
    const [m0, c0] = punkty[j - 1];
    const [m1, c1] = punkty[j];
    const t = (i - m0) / (m1 - m0);
    const v = c0 + (c1 - c0) * t + Math.sin(Math.PI * t) * fala * Math.sin(i * 1.7);
    out.push(Math.round(v * 100) / 100);
  }
  return out;
}

export const FIO_DETAIL: Record<string, FioFundDetail> = {
  generali: {
    nabycia: [
      { nr: 'ZL/2025/001482', date: '15.01.2025', wycena: '16.01.2025', account: 'Główny', units: 3000, price: 95.2 },
      { nr: 'ZL/2025/006913', date: '12.05.2025', wycena: '13.05.2025', account: 'Główny', units: 706.1, price: 96.4 },
      { nr: 'ZL/2026/004207', date: '10.04.2026', wycena: '13.04.2026', account: 'IKE', units: 500, price: 100 },
      { nr: 'ZL/2026/011536', date: '15.09.2026', wycena: '16.09.2026', account: 'Główny', units: 500, price: 100 },
    ],
    ceny: ceny([[0, 95.2], [4, 96.4], [10, 98.1], [15, 100], [20, 100], [22, 100]], 0.35),
    produkt: {
      polityka: 'Fundusz inwestuje głównie w obligacje skarbowe i korporacyjne o różnym terminie zapadalności, w Polsce i za granicą. Celem jest wzrost wartości aktywów przy umiarkowanym ryzyku.',
      benchmark: '80% TBSP Index + 20% WIBID 3M',
      stopy: [
        { okres: '1M', fundusz: 0.3, benchmark: 0.4 },
        { okres: '3M', fundusz: 1.1, benchmark: 1.0 },
        { okres: '12M', fundusz: 4.6, benchmark: 4.2 },
        { okres: '3 lata', fundusz: 14.8, benchmark: 13.1 },
      ],
      oplata: '1,20% rocznie',
      minWplata: '100,00 PLN',
      wycenaCzestosc: 'w każdy dzień sesyjny',
      start: '2006',
      dokumenty: ['Kluczowe informacje (KID)', 'Karta funduszu', 'Prospekt informacyjny'],
    },
  },
  skarbiec: {
    nabycia: [
      { nr: 'ZL/2025/002277', date: '20.02.2025', wycena: '21.02.2025', account: 'IKE', units: 260.481, price: 130.5 },
      { nr: 'ZL/2026/008854', date: '01.07.2026', wycena: '02.07.2026', account: 'IKE', units: 206.186, price: 145.5 },
    ],
    ceny: ceny([[1, 130.5], [8, 138.2], [13, 141.4], [18, 145.5], [22, 150]], 3.2),
    produkt: {
      polityka: 'Fundusz akcji polskich spółek o niskich wskaźnikach wyceny względem wartości. Spółki dywidendowe stanowią znaczną część portfela, a część dochodu fundusz wypłaca uczestnikom.',
      benchmark: '90% WIG + 10% WIBID 3M',
      stopy: [
        { okres: '1M', fundusz: 1.4, benchmark: 1.1 },
        { okres: '3M', fundusz: 3.9, benchmark: 4.6 },
        { okres: '12M', fundusz: 8.3, benchmark: 9.0 },
        { okres: '3 lata', fundusz: 31.2, benchmark: 27.5 },
      ],
      oplata: '2,50% rocznie',
      minWplata: '500,00 PLN',
      wycenaCzestosc: 'w każdy dzień sesyjny',
      start: '2003',
      dokumenty: ['Kluczowe informacje (KID)', 'Karta funduszu', 'Prospekt informacyjny', 'Polityka wypłaty dochodów'],
    },
  },
  quercus: {
    nabycia: [{ nr: 'ZL/2025/003318', date: '05.03.2025', wycena: '06.03.2025', account: 'OKI', units: 312.5, price: 92.8 }],
    ceny: ceny([[2, 92.8], [9, 94.1], [16, 95.2], [22, 96]], 0.6),
    produkt: {
      polityka: 'Fundusz łączy instrumenty dłużne z niewielką częścią akcji i ogranicza zmienność wartości jednostki. Celem jest ochrona kapitału przy wyniku powyżej lokat.',
      benchmark: 'WIBID 3M + 1,5%',
      stopy: [
        { okres: '1M', fundusz: 0.2, benchmark: 0.5 },
        { okres: '3M', fundusz: 0.8, benchmark: 1.4 },
        { okres: '12M', fundusz: 3.4, benchmark: 5.6 },
        { okres: '3 lata', fundusz: 12.9, benchmark: 17.2 },
      ],
      oplata: '1,50% rocznie',
      minWplata: '100,00 PLN',
      wycenaCzestosc: 'w każdy dzień sesyjny',
      start: '2012',
      dokumenty: ['Kluczowe informacje (KID)', 'Karta funduszu', 'Prospekt informacyjny'],
    },
  },
  investor: {
    nabycia: [{ nr: 'ZL/2025/007702', date: '20.06.2025', wycena: '23.06.2025', account: 'Główny', units: 148.148, price: 131.35 }],
    ceny: ceny([[5, 131.35], [12, 133.1], [22, 135]], 0.5),
    produkt: {
      polityka: 'Fundusz inwestuje w obligacje rządowe i korporacyjne denominowane w dolarze amerykańskim, bez zabezpieczenia walutowego.',
      benchmark: 'Bloomberg US Aggregate 1–5Y',
      stopy: [
        { okres: '1M', fundusz: 0.2, benchmark: 0.2 },
        { okres: '3M', fundusz: 0.9, benchmark: 0.8 },
        { okres: '12M', fundusz: 3.0, benchmark: 3.3 },
        { okres: '3 lata', fundusz: 9.4, benchmark: 9.9 },
      ],
      oplata: '1,00% rocznie',
      minWplata: '50,00 USD',
      wycenaCzestosc: 'w każdy dzień sesyjny',
      start: '2015',
      dokumenty: ['Kluczowe informacje (KID)', 'Karta funduszu', 'Prospekt informacyjny'],
    },
  },
};

export const fioKoszt = (d: FioFundDetail, account?: string) =>
  d.nabycia.filter((n) => !account || n.account === account).reduce((a, n) => a + Math.round(n.units * n.price * 100) / 100, 0);
