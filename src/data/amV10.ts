/* Strategia Asset Management Dawida — uklad z wireframe'u AM02 (623:195),
   liczby dopasowane do jego karty w Portfelu: wartosc 168 746 PLN, ekspozycja
   obligacje korporacyjne 96 400 / FIO 58 200 / rezerwa gotowkowa 14 146,
   ryzyko 2 / 7. Parametry (oplaty, minima) jak w ofercie „Strategia konserwatywna”.
   Fundusze w skladzie i ich proporcje w grupach — z wireframe'u. */

export type AmFundusz = { name: string; tfi: string; value: number; gain: number };

export const AM_STRATEGIA = {
  id: 'am-konserwatywna',
  name: 'Strategia konserwatywna',
  number: '00-00-008801',
  opened: '02.10.2023',
  value: 168746,
  ytd: 4.92,
  /* srodki w okresie (YTD) */
  start: { value: 112000, date: '31.12.2025' },
  wplata: { value: 50000, date: '01.07.2026' },
  wynik: 6746,
  end: { date: '18.11.2026' },
  ekspozycja: [
    { name: 'Obligacje korporacyjne', value: 96400 },
    { name: 'Fundusze inwestycyjne otwarte', value: 58200 },
    { name: 'Rezerwa gotówkowa', value: 14146 },
  ],
  oplaty: {
    zarzadzanie: { value: 906.4, note: '0,90% rocznie, naliczane od wartości aktywów' },
    sukces: { value: 0, note: 'strategia bez wynagrodzenia za sukces' },
    wplywPp: -0.66,
  },
  sklad: [
    { name: 'Schroder ISF Euro Credit Conviction', tfi: 'Schroder TFI', value: 48200, gain: 3108.9 },
    { name: 'FF — US Dollar Bond Fund', tfi: 'Fidelity Investments', value: 36150, gain: 2331.68 },
    { name: 'Franklin U.S. Government Fund', tfi: 'Franklin Templeton TFI', value: 29100, gain: 1876.95 },
    { name: 'Quercus Obligacji Skarbowych', tfi: 'Quercus TFI', value: 14550, gain: 938.48 },
    { name: 'FF — Global Inflation-Linked Bond Fund', tfi: 'Fidelity Investments', value: 14550, gain: 938.48 },
    { name: 'Allianz Pimco Global High Yield Bond', tfi: 'Allianz TFI', value: 12050, gain: 777.23 },
  ] as AmFundusz[],
  rezerwa: { value: 14146, note: 'część środków utrzymywana w gotówce, zgodnie z regulaminem strategii' },
  info: [
    ['Benchmark', 'WIBOR 6M + 1,5 p.p.'],
    ['Wynagrodzenie za zarządzanie', '0,9% rocznie'],
    ['Wynagrodzenie za sukces', 'brak'],
    ['Poziom ryzyka', '2 / 7'],
    ['Min. zalecany horyzont', '3 lata'],
    ['Waluta', 'PLN'],
    ['Data otwarcia', '02.10.2023'],
    ['Minimalna dopłata', '50 000,00 PLN'],
    ['Minimalna wypłata', '20 000,00 PLN'],
    ['Minimalna wartość strategii', '150 000,00 PLN'],
    ['Wypłata dywidend', 'Nie — dochody są reinwestowane'],
  ],
  minDoplata: 50000,
  minWyplata: 20000,
  minWartosc: 150000,
  doradca: { name: 'Artur Wysocki', contact: 'a.wysocki@michaelstrom.pl · +48 22 128 59 10' },
  dokumenty: ['Umowa o zarządzanie', 'Regulamin strategii', 'KID', 'Raport kwartalny Q3 2026'],
  benchmark: 'WIBOR 6M + 1,5 p.p.',
};
