/* Oferta (nr 12/13) — tresc z wireframe'ow „Oferta V2 — zakladki” (647:27).
   Daty zapisow przesuniete za „dzis” prototypu (20.11.2026), zeby oferty byly
   otwarte. Pierwsza strategia AM nazywa sie jak strategia w portfelu Dawida
   (konserwatywna), zeby znacznik „Masz tę strategię” wskazywal ja naprawde. */

export type OfertaTab = 'prywatne' | 'publiczne' | 'fundusze' | 'obligacje' | 'fiz' | 'am';

export const OFERTA_TABS: { id: OfertaTab; label: string; count: string }[] = [
  { id: 'prywatne', label: 'Oferty prywatne', count: '2' },
  { id: 'publiczne', label: 'Oferty publiczne', count: '6' },
  { id: 'fundusze', label: 'Fundusze', count: '1 084' },
  { id: 'obligacje', label: 'Obligacje', count: '412' },
  { id: 'fiz', label: 'Certyfikaty FIZ', count: '38' },
  { id: 'am', label: 'Asset Management', count: '4' },
];

export type Emisja = {
  id: string;
  issuer: string;
  series: string;
  /** „Obligacje” albo „FIZ” — znacznik w rogu karty publicznej */
  kind: 'Obligacje' | 'FIZ';
  /** linia nad duza liczba: baza oprocentowania albo opis wskaznika */
  base: string;
  rate: number;
  note: string;
  until: string;
  min: number;
  /** wartosc nominalna jednej obligacji / cena certyfikatu, PLN */
  unit: number;
};

export const OFERTY_PRYWATNE: Emisja[] = [
  { id: 'arkada-d', issuer: 'Arkada Invest SA', series: 'Obligacje serii D', kind: 'Obligacje', base: 'WIBOR 6M + 5,10 p.p.', rate: 9.25, note: 'przykładowa kalkulacja oprocentowania w skali roku', until: '29.12.2026', min: 100000, unit: 1000 },
  { id: 'msfiz-3', issuer: 'Michael / Ström FIZ Aktywów Niepublicznych', series: 'Certyfikaty serii 3', kind: 'FIZ', base: 'Cel inwestycyjny', rate: 12, note: 'cel w skali roku, nie jest gwarantowany', until: '31.12.2026', min: 250000, unit: 1000 },
];

export const OFERTY_PUBLICZNE: Emisja[] = [
  { id: 'ms-k', issuer: 'Michael / Ström SA', series: 'Obligacje serii K', kind: 'Obligacje', base: 'WIBOR 6M + 3,80 p.p.', rate: 7.95, note: 'przykładowa kalkulacja oprocentowania w skali roku', until: '24.12.2026', min: 5000, unit: 1000 },
  { id: 'vehis-r', issuer: 'VEHIS Finanse SA', series: 'Obligacje serii R', kind: 'Obligacje', base: 'WIBOR 6M + 1,60 p.p.', rate: 5.75, note: 'przykładowa kalkulacja oprocentowania w skali roku', until: '07.01.2027', min: 10000, unit: 1000 },
  { id: 'msfiz-14', issuer: 'Michael / Ström FIZ', series: 'Certyfikaty serii 14', kind: 'FIZ', base: 'Stopa zwrotu za ostatnie 12 miesięcy', rate: 9.2, note: 'na 30.09.2026 · wyniki historyczne nie gwarantują przyszłych', until: '28.12.2026', min: 50000, unit: 100 },
  { id: 'victoria-c1', issuer: 'Victoria Dom SA', series: 'Obligacje serii C1', kind: 'Obligacje', base: 'WIBOR 6M + 4,20 p.p.', rate: 8.35, note: 'przykładowa kalkulacja oprocentowania w skali roku', until: '12.01.2027', min: 5000, unit: 1000 },
  { id: 'nordvik-e', issuer: 'Nordvik Development', series: 'Obligacje serii E', kind: 'Obligacje', base: 'WIBOR 3M + 4,50 p.p.', rate: 8.62, note: 'przykładowa kalkulacja oprocentowania w skali roku', until: '21.01.2027', min: 10000, unit: 1000 },
  { id: 'polmax-b', issuer: 'Polmax Energia SA', series: 'Obligacje serii B', kind: 'Obligacje', base: 'oprocentowanie stałe', rate: 8.25, note: 'przykładowa kalkulacja oprocentowania w skali roku', until: '05.02.2027', min: 25000, unit: 1000 },
];

export type Strategia = {
  id: string;
  name: string;
  desc: string;
  result: string;
  sri: string;
  horizon: string;
  min: string;
  fee: string;
  success: string;
};

export const AM_KROKI = [
  { title: 'Wniosek', sub: 'Wybierasz strategię i zostawiasz wniosek.' },
  { title: 'Rozmowa z doradcą', sub: 'Ankieta adekwatności i dopasowanie profilu.' },
  { title: 'Umowa o zarządzanie', sub: 'Podpisanie umowy i pełnomocnictwa.' },
  { title: 'Wpłata i uruchomienie', sub: 'Zarządzający buduje portfel.' },
];

export const AM_STRATEGIE: Strategia[] = [
  { id: 'konserwatywna', name: 'Strategia konserwatywna', desc: 'Obligacje korporacyjne i skarbowe, z naciskiem na emisje z naszego rynku pierwotnego.', result: '+6,84%', sri: '2 / 7', horizon: '3–5 lat', min: '150 000 PLN', fee: '0,90% rocznie', success: 'bez success fee' },
  { id: 'obligacji', name: 'Strategia Obligacji Korporacyjnych', desc: 'Portfel obligacji korporacyjnych budowany wokół emisji, które sami organizujemy.', result: '+8,10%', sri: '2 / 7', horizon: '3–5 lat', min: '200 000 PLN', fee: '1,10% rocznie', success: '10% od zysku ponad WIBOR' },
  { id: 'zrownowazona', name: 'Strategia Zrównoważona', desc: 'Obligacje i akcje w proporcji ok. 60/40, z aktywną zmianą alokacji.', result: '+11,20%', sri: '3 / 7', horizon: '5+ lat', min: '250 000 PLN', fee: '1,40% rocznie', success: '15% od zysku ponad benchmark' },
  { id: 'akcyjna', name: 'Strategia Akcyjna', desc: 'Akcje spółek z GPW i rynków rozwiniętych, portfel skoncentrowany.', result: '+18,45%', sri: '5 / 7', horizon: '7+ lat', min: '500 000 PLN', fee: '1,80% rocznie', success: '20% od zysku ponad benchmark' },
];

/* Okno „Informacja dla inwestora” przed zapisem — tresc skrocona z wireframe'u
   O05m (691:70404), dlugosc wystarczy, zeby trzeba bylo przewinac. */
export const INFORMACJA_DLA_INWESTORA = (emitent: string, seria: string) => [
  `${emitent} (dalej „Emitent”) informuje, że przed uzyskaniem dostępu do materiałów informacyjnych dotyczących emisji ${seria.toLowerCase()} konieczne jest uważne zapoznanie się z treścią poniższego komunikatu (dalej „Komunikat”). Materiały informacyjne dotyczą oferty prowadzonej na terytorium Rzeczypospolitej Polskiej.`,
  'Oferta prowadzona jest za pośrednictwem firmy inwestycyjnej — Michael / Ström Dom Maklerski S.A. z siedzibą w Warszawie, ul. Pańska 97, 00-834 Warszawa (dalej „MS DM”). Jedynym prawnie wiążącym dokumentem ofertowym zawierającym informacje o Emitencie i oferowanych papierach wartościowych jest dokument ofertowy sporządzony zgodnie z obowiązującymi przepisami.',
  'Dokument ofertowy jest dostępny w postaci elektronicznej na stronie internetowej Emitenta oraz na stronie MS DM. Dokument jest ważny przez okres 12 miesięcy od dnia jego zatwierdzenia, chyba że jego ważność wygaśnie wcześniej w określonych przypadkach, o czym Emitent poinformuje w sposób, w jaki udostępniono dokument.',
  'Każdy nowy znaczący czynnik, istotny błąd lub istotna niedokładność odnoszące się do informacji zawartych w dokumencie ofertowym, które mogą wpłynąć na ocenę papierów wartościowych, zostaną wskazane bez zbędnej zwłoki w suplemencie. Jeśli suplement zostanie opublikowany po złożeniu zapisu, inwestorowi przysługuje uprawnienie do uchylenia się od skutków prawnych złożonego zapisu.',
  'Nie należy podejmować decyzji inwestycyjnej bez zapoznania się z dokumentem ofertowym oraz wszelkimi suplementami i komunikatami aktualizującymi. Materiały informacyjne nie mogą być traktowane jako usługa doradztwa inwestycyjnego, rekomendacja ani oferta w rozumieniu przepisów prawa cywilnego.',
  'Inwestowanie w instrumenty finansowe wiąże się z ryzykiem utraty części lub całości zainwestowanych środków. Wyniki historyczne nie gwarantują przyszłych wyników. Przydział papierów wartościowych następuje po zakończeniu zapisów, a w przypadku nadsubskrypcji zapisy mogą zostać proporcjonalnie zredukowane.',
];

/* ------------------------ etap 2: tabele (V2b, V2c, V2d) ------------------------ */

export type Fundusz = { name: string; tfi: string; cat: string; price: number; date: string; r1d: number; r1m: number; r6m: number; min: number };

export const FUNDUSZE: Fundusz[] = [
  { name: 'Quercus Obligacji Skarbowych', tfi: 'Quercus TFI', cat: 'Dłużne skarbowe', price: 142.18, date: '18.11.2026', r1d: 4.21, r1m: 5.88, r6m: 14.2, min: 500 },
  { name: 'Franklin U.S. Government Fund', tfi: 'Franklin Templeton TFI', cat: 'Dłużne zagraniczne', price: 68.4, date: '18.11.2026', r1d: 6.08, r1m: 7.12, r6m: 18.44, min: 500 },
  { name: 'Schroder ISF Euro Credit Conviction', tfi: 'Schroder TFI', cat: 'Dłużne korporacyjne', price: 121.05, date: '18.11.2026', r1d: 5.42, r1m: 6.7, r6m: 16.05, min: 1000 },
  { name: 'FF — Global Inflation-Linked Bond', tfi: 'Fidelity Investments', cat: 'Dłużne indeksowane', price: 94.72, date: '18.11.2026', r1d: 3.18, r1m: 4.02, r6m: 11.38, min: 1000 },
  { name: 'Schroder ISF Global Equity', tfi: 'Schroder TFI', cat: 'Akcyjne globalne', price: 318.9, date: '18.11.2026', r1d: 11.44, r1m: 14.86, r6m: 42.1, min: 1000 },
  { name: 'Quercus Global Growth', tfi: 'Quercus TFI', cat: 'Akcyjne globalne', price: 205.33, date: '18.11.2026', r1d: 9.88, r1m: 12.04, r6m: 36.72, min: 500 },
  { name: 'Allianz Pimco Global High Yield Bond', tfi: 'Allianz TFI', cat: 'Dłużne high yield', price: 158.6, date: '18.11.2026', r1d: 6.95, r1m: 8.41, r6m: 21.06, min: 1000 },
  { name: 'FF — Global Dividend Fund', tfi: 'Fidelity Investments', cat: 'Akcyjne dywidendowe', price: 246.15, date: '18.11.2026', r1d: 8.02, r1m: 10.55, r6m: 29.8, min: 1000 },
];

/* null = brak danych z sesji (kreska w tabeli) */
export type Notowana = {
  issuer: string;
  ticker: string;
  market: string;
  series?: string;
  type: 'Korporacyjne' | 'Skarbowe' | 'Komunalne' | 'Listy zastawne';
  ref: number;
  open: number | null;
  close: number | null;
  min: number | null;
  max: number | null;
  avg: number | null;
  vol: number | null;
  coupon: number | null;
  maturity: string;
};

export const NOTOWANE: Notowana[] = [
  { issuer: 'AB', ticker: 'ABE0227', market: 'WSE MTF CLOB Bonds', series: 'AB07 18022', type: 'Korporacyjne', ref: 100, open: null, close: 100, min: null, max: null, avg: null, vol: null, coupon: 6.44, maturity: '18.02.2027' },
  { issuer: 'AB', ticker: 'ABE0730', market: 'WSE MTF CLOB Bonds', series: 'AB08150730', type: 'Korporacyjne', ref: 100, open: null, close: 100, min: null, max: null, avg: null, vol: null, coupon: null, maturity: '15.07.2030' },
  { issuer: 'ARCHE', ticker: 'ACH0427', market: 'WSE MTF CLOB Bonds', series: 'L', type: 'Korporacyjne', ref: 100.8, open: null, close: 100.8, min: null, max: null, avg: null, vol: null, coupon: 8.24, maturity: '02.04.2027' },
  { issuer: 'ARCHE', ticker: 'ACH0628', market: 'WSE MTF CLOB Bonds', series: 'M', type: 'Korporacyjne', ref: 102.5, open: 102.1, close: 102.5, min: 102, max: 102.5, avg: null, vol: 19, coupon: 8.34, maturity: '18.06.2028' },
  { issuer: 'ARCHE', ticker: 'ACH0729', market: 'WSE MTF CLOB Bonds', series: 'N', type: 'Korporacyjne', ref: 102, open: 102.11, close: 102, min: 102, max: 102.11, avg: null, vol: 30, coupon: 7.71, maturity: '21.07.2029' },
  { issuer: 'ADATEX', ticker: 'ADX1128', market: 'WSE MTF CLOB Bonds', series: 'B', type: 'Korporacyjne', ref: 101.5, open: null, close: 101.5, min: null, max: null, avg: null, vol: null, coupon: 9.9, maturity: '21.11.2028' },
  { issuer: 'ADATEX', ticker: 'ADX1227', market: 'WSE MTF CLOB Bonds', series: 'A', type: 'Korporacyjne', ref: 101.2, open: 101.2, close: 101.2, min: 101.2, max: 101.2, avg: null, vol: 31, coupon: 9.44, maturity: '13.12.2027' },
  { issuer: 'GMINA ALEKSANDRÓW ŁÓDZKI', ticker: 'AL11129', market: 'WSE RM CLOB Bonds', type: 'Komunalne', ref: 100, open: null, close: 100, min: null, max: null, avg: null, vol: null, coupon: null, maturity: '26.11.2029' },
  { issuer: 'ALLEGRO.EU', ticker: 'ALE0630', market: 'WSE MTF CLOB Bonds', series: 'A', type: 'Korporacyjne', ref: 101.84, open: 101.84, close: 101.84, min: 101.84, max: 101.84, avg: null, vol: 20, coupon: 5.21, maturity: '28.06.2030' },
  { issuer: 'VICTORIA DOM', ticker: 'VID0628', market: 'WSE MTF CLOB Bonds', series: 'B2', type: 'Korporacyjne', ref: 101.4, open: 101.4, close: 101.4, min: 101.2, max: 101.55, avg: 101.38, vol: 142, coupon: 7.66, maturity: '30.06.2028' },
];

export type Certyfikat = { fund: string; ticker: string; ref: number; open: number | null; close: number | null; min: number | null; max: number | null; avg: number | null; vol: number | null; wanci: number; wanciDate: string };

export const CERTYFIKATY: Certyfikat[] = [
  { fund: 'ROCKBRIDGE FIZ BI2', ticker: 'BPHFIZBI2', ref: 175.61, open: null, close: 175.61, min: null, max: null, avg: null, vol: null, wanci: 182.4, wanciDate: '30.09.2026' },
  { fund: 'ROCKBRIDGE FIZ BI4', ticker: 'BPHFIZBI4', ref: 155.6, open: null, close: 155.6, min: null, max: null, avg: null, vol: null, wanci: 158.1, wanciDate: '30.09.2026' },
  { fund: 'ROCKBRIDGE FIZ BI5', ticker: 'BPHFIZBI5', ref: 141.1, open: null, close: 141.1, min: null, max: null, avg: null, vol: null, wanci: 140.05, wanciDate: '30.09.2026' },
  { fund: 'ROCKBRIDGE FIZ MULTI INWEST', ticker: 'BPHFIZMLI', ref: 120.4, open: null, close: 120.4, min: null, max: null, avg: null, vol: null, wanci: 123.88, wanciDate: '30.09.2026' },
  { fund: 'EQUES AKTYWNEGO INWESTOWANIA', ticker: 'EAIFIZ', ref: 2250, open: null, close: 2250, min: null, max: null, avg: null, vol: null, wanci: 2310.5, wanciDate: '30.09.2026' },
  { fund: 'EQUES AKUMULACJI MAJĄTKU', ticker: 'EAMFIZ', ref: 1530, open: null, close: 1530, min: null, max: null, avg: null, vol: null, wanci: 1512.3, wanciDate: '30.09.2026' },
  { fund: 'EQUES AKCJI SEKTORA PRYWATNEGO', ticker: 'EASPFIZ', ref: 3260, open: 3260, close: 3260, min: 3260, max: 3260, avg: null, vol: 2, wanci: 3198.4, wanciDate: '30.09.2026' },
];
