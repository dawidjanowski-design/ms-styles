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
