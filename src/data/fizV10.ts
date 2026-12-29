/* Fundusze Inwestycyjne Zamkniete (nr 13) — dane ekranu klasy (wireframe B07 w Figmie).

   Z danych prototypu: 4 fundusze na rachunku Glownym (accountV10: liczba certyfikatow
   i wycena), wartosc klasy 421 864 PLN, wynik 12M +28 640 PLN i IRR 12M 7,02% (karta
   klasy w Portfelu), wykup Rockbridge FIZ 19.11.2026 +6 500 EUR = 28 076 PLN (cashV10).

   ZALOZENIA SZKICU (do potwierdzenia z DMMS):
   - ceny nabycia: FOK FIZ 153 864 PLN, pozostale po cenie emisyjnej (wycena = cena
     nabycia, wynik 0) — dlatego wynik od zakupu to tylko FOK FIZ (+18 000 PLN);
   - wynik 12M = zmiana wyceny 18 000 + dochody wyplacone przez fundusz 8 480,30
     + zrealizowany przy wykupie Rockbridge 500 EUR (2 159,70 PLN po kursie z wykupu);
   - dochody FOK FIZ wyplacane kwartalnie (31.03, 30.06, 30.09.2026);
   - wycena certyfikatow raz na kwartal (ostatnia 30.09.2026), okna wykupu w dniach
     wyceny, zadanie 2 tygodnie przed, wyplata do 15. dnia kolejnego miesiaca. */

export type FizFund = {
  id: string;
  name: string;
  series: string;
  account: string;
  count: number;
  /** wycena certyfikatu, PLN */
  price: number;
  priceDate: string;
  /** koszt nabycia, PLN */
  cost: number;
  window: string;
  windowRequest: string;
  windowPayout: string;
  frequency: 'co kwartał' | 'co pół roku' | 'raz w roku';
  /** dochody wyplacone przez fundusz w ostatnich 12 miesiacach, PLN */
  income12m?: number;
  /** serie certyfikatow (rozmowa z T. Milkosiem 28.12.2026: klient czesto ma kilka serii tego
      samego funduszu i chce widziec wynik kazdej); bez listy — jedna seria z `series` */
  serie?: FizSeria[];
  /** najblizsza wyplata dochodu (fundusz dystrybuujacy) */
  dochodNajblizszy?: string;
};

export type FizSeria = { name: string; count: number; cost: number; date: string };

export const FIZ_FUNDS: FizFund[] = [
  { id: 'fok', name: 'Fundusz Obligacji Korporacyjnych FIZ', series: 'serie B i D', account: 'Główny', count: 120, price: 1432.2, priceDate: '30.09.2026', cost: 153864, window: '31.12.2026', windowRequest: '15.12.2026', windowPayout: '15.01.2027', frequency: 'co kwartał', income12m: 8480.3, dochodNajblizszy: '31.12.2026',
    serie: [
      { name: 'seria B', count: 70, cost: 87500, date: '15.03.2024' },
      { name: 'seria D', count: 50, cost: 66364, date: '10.10.2025' },
    ] },
  { id: 'fok2', name: 'Fundusz Obligacji Korporacyjnych II FIZ', series: 'seria A', account: 'Główny', count: 100, price: 1000, priceDate: '30.09.2026', cost: 100000, window: '31.12.2026', windowRequest: '15.12.2026', windowPayout: '15.01.2027', frequency: 'co kwartał' },
  { id: 'fods', name: 'Fundusz Obligacji Dużych Spółek FIZ', series: 'seria A', account: 'Główny', count: 50, price: 1000, priceDate: '30.09.2026', cost: 50000, window: '30.06.2027', windowRequest: '14.06.2027', windowPayout: '15.07.2027', frequency: 'co pół roku' },
  { id: 'fos', name: 'Fundusz Obligacji Strategicznych FIZ', series: 'serie C i E', account: 'Główny', count: 80, price: 1250, priceDate: '30.09.2026', cost: 100000, window: '30.06.2027', windowRequest: '14.06.2027', windowPayout: '15.07.2027', frequency: 'raz w roku',
    serie: [
      { name: 'seria C', count: 50, cost: 62500, date: '20.06.2024' },
      { name: 'seria E', count: 30, cost: 37500, date: '18.06.2026' },
    ] },
];

export const fizValue = (f: FizFund) => Math.round(f.count * f.price * 100) / 100;
/* ZALOZENIE SZKICU: podzial FOK FIZ i FOS FIZ na serie (daty i koszty serii); sumy jak w funduszu. */
export const fizSerie = (f: FizFund): FizSeria[] => f.serie ?? [{ name: f.series, count: f.count, cost: f.cost, date: '' }];

export const FIZ_SUMMARY = {
  share: '9,8% wartości całego portfela',
  priceDate: '30.09.2026',
};

/* Dochody wyplacone przez fundusze w ostatnich 12 miesiacach (XII 2025 – XI 2026). */
export const FIZ_INCOME_12M: { label: string; value: number }[] = [
  { label: 'XII 2025', value: 0 },
  { label: 'I 2026', value: 0 },
  { label: 'II 2026', value: 0 },
  { label: 'III 2026', value: 2800.1 },
  { label: 'IV 2026', value: 0 },
  { label: 'V 2026', value: 0 },
  { label: 'VI 2026', value: 2840.1 },
  { label: 'VII 2026', value: 0 },
  { label: 'VIII 2026', value: 0 },
  { label: 'IX 2026', value: 2840.1 },
  { label: 'X 2026', value: 0 },
  { label: 'XI 2026', value: 0 },
];

/* Zmiana wyceny certyfikatow (12M) — wycena raz na kwartal, wiec zmiana pojawia sie
   w miesiacach wyceny. ZALOZENIE SZKICU: rozklad 18 000 PLN FOK FIZ na trzy kwartaly. */
export const FIZ_GAIN_12M: number[] = [0, 0, 0, 5400, 0, 0, 6100, 0, 0, 6500, 0, 0];

export const FIZ_RESULT = {
  value: '+28 640,00 PLN',
  irr: '+7,02%',
  parts: [
    { label: 'Zmiana wyceny certyfikatów', value: '+18 000,00 PLN' },
    { label: 'Dochody wypłacone przez fundusze', value: '+8 480,30 PLN' },
    { label: 'Zrealizowany przy wykupach', value: '+2 159,70 PLN' },
  ],
};

export type FizOp = { id: string; date: string; type: string; instrument: string; account: string; amount: string; negative?: boolean; status: string };

export const FIZ_OPS: FizOp[] = [
  { id: 'f1', date: '19.11.2026', type: 'Wykup certyfikatów', instrument: 'Rockbridge FIZ · 60 szt.', account: 'Główny', amount: '+6 500,00 EUR', status: 'Rozliczone' },
  { id: 'f2', date: '30.09.2026', type: 'Wypłata dochodu', instrument: 'Fundusz Obligacji Korporacyjnych FIZ', account: 'Główny', amount: '+2 840,10 PLN', status: 'Rozliczone' },
  { id: 'f3', date: '20.08.2026', type: 'Nabycie certyfikatów', instrument: 'Fundusz Obligacji Strategicznych FIZ · 80 szt.', account: 'Główny', amount: '−100 000,00 PLN', negative: true, status: 'Rozliczone' },
  { id: 'f4', date: '30.06.2026', type: 'Wypłata dochodu', instrument: 'Fundusz Obligacji Korporacyjnych FIZ', account: 'Główny', amount: '+2 840,10 PLN', status: 'Rozliczone' },
  { id: 'f5', date: '31.03.2026', type: 'Wypłata dochodu', instrument: 'Fundusz Obligacji Korporacyjnych FIZ', account: 'Główny', amount: '+2 800,10 PLN', status: 'Rozliczone' },
  { id: 'f6', date: '12.03.2026', type: 'Nabycie certyfikatów', instrument: 'Fundusz Obligacji Dużych Spółek FIZ · 50 szt.', account: 'Główny', amount: '−50 000,00 PLN', negative: true, status: 'Rozliczone' },
  { id: 'f7', date: '15.01.2026', type: 'Nabycie certyfikatów', instrument: 'Fundusz Obligacji Korporacyjnych II FIZ · 100 szt.', account: 'Główny', amount: '−100 000,00 PLN', negative: true, status: 'Rozliczone' },
  { id: 'f8', date: '15.12.2025', type: 'Nabycie certyfikatów', instrument: 'Fundusz Obligacji Korporacyjnych FIZ · 120 szt.', account: 'Główny', amount: '−153 864,00 PLN', negative: true, status: 'Rozliczone' },
  { id: 'f9', date: '14.03.2024', type: 'Nabycie certyfikatów', instrument: 'Rockbridge FIZ · 60 szt.', account: 'Główny', amount: '−6 000,00 EUR', negative: true, status: 'Rozliczone' },
];

export const FIZ_CLOSED = [
  { id: 'c1', name: 'Rockbridge FIZ', sub: 'Główny · wykup certyfikatów', period: '03.2024 – 11.2026', periodSub: '2 lata 8 miesięcy', count: '60 szt.', invested: '6 000,00 EUR', received: '6 500,00 EUR', result: '+500,00 EUR', irr: '3,04%' },
];

export const FIZ_KONTA = [{ id: 'glowny', name: 'Główny', number: '00-00-006858', meta: '4 fundusze' }];

/* Analiza dla dluzszych okresow — kwartaly wyceny przed XII 2025 (wycena w III, VI i IX, jak w 12M) (od zakupu w III 2024).
   ZALOZENIE SZKICU: zmiana wyceny i dochody FOK FIZ w poprzednich kwartalach oraz
   stopy zwrotu 24M 7,35% i od poczatku 7,41%. Wykup Rockbridge (11.2026) miesci sie
   we wszystkich okresach, wiec zrealizowany wynik jest ten sam. */
export const FIZ_EARLIER: { label: string; gain: number; income: number }[] = [
  { label: 'III 2024', gain: 0, income: 0 },
  { label: 'IV 2024', gain: 0, income: 0 },
  { label: 'V 2024', gain: 0, income: 0 },
  { label: 'VI 2024', gain: 2800, income: 2400 },
  { label: 'VII 2024', gain: 0, income: 0 },
  { label: 'VIII 2024', gain: 0, income: 0 },
  { label: 'IX 2024', gain: 3300, income: 2520 },
  { label: 'X 2024', gain: 0, income: 0 },
  { label: 'XI 2024', gain: 0, income: 0 },
  { label: 'XII 2024', gain: 0, income: 0 },
  { label: 'I 2025', gain: 0, income: 0 },
  { label: 'II 2025', gain: 0, income: 0 },
  { label: 'III 2025', gain: 4200, income: 2690.2 },
  { label: 'IV 2025', gain: 0, income: 0 },
  { label: 'V 2025', gain: 0, income: 0 },
  { label: 'VI 2025', gain: 4600, income: 2720.1 },
  { label: 'VII 2025', gain: 0, income: 0 },
  { label: 'VIII 2025', gain: 0, income: 0 },
  { label: 'IX 2025', gain: 4800, income: 2760.3 },
  { label: 'X 2025', gain: 0, income: 0 },
  { label: 'XI 2025', gain: 0, income: 0 },
];
export const FIZ_IRR = { '24M': '+7,35%', 'Od początku': '+7,41%' } as const;
export const FIZ_REALIZED = 2159.7;
/* „Aktualnie posiadane” w Analizie: bez wykupionego Rockbridge FIZ (zrealizowany 2 159,70 PLN).
   ZALOZENIE SZKICU: stopy zwrotu samych posiadanych certyfikatow. */
export const FIZ_IRR_HELD = { '12M': '+6,49%', '24M': '+7,03%', 'Od początku': '+7,15%' } as const;
/* Krotkie okresy Analizy: 1M, 3M, 6M i od poczatku roku (rozmowa z T. Milkosiem 28.12.2026).
   ZALOZENIE SZKICU: stopy zwrotu dla tych okresow — do podmiany na wyliczenia z systemu. */
export const FIZ_IRR_KROTKIE = {
  wszystkie: { '1M': '+7,64%', '3M': '+7,22%', '6M': '+7,10%', YTD: '+7,05%' },
  posiadane: { '1M': '+0,00%', '3M': '+6,58%', '6M': '+6,55%', YTD: '+6,51%' },
} as const;
