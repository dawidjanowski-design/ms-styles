/* Obligacje skarbowe w stylistyce nr 13 — dane do ekranu klasy (szkic B05 w Figmie).
   Z prototypu: wartosc 316 398 PLN (Portfel), serie DS1033 i WZ1131 (rachunek Glowny).
   Kupony i terminy wg komunikatow MF (gov.pl/finanse, „Kupony”): DS1033 6,00% rocznie
   (60,00 zl/szt., 25.10); WZ1131 WIBOR 6M, polroczne 25.05/25.11 — 5,81% (29,05 zl),
   5,01% (25,05), 4,16% (20,80), 3,96% (19,80), biezacy okres 25.11.2026–25.05.2027 3,98% (19,90).
   ZALOZENIA SZKICU (do potwierdzenia): liczba sztuk, daty i ceny zakupu, wartosci biezace serii,
   rentownosc per seria, zmiana wyceny, prowizje i stopa zwrotu 12M. Odsetki brutto. */

import type { Serie } from './corpV10';

export type SkarbSeries = {
  id: string;
  name: string;
  sub: string;
  rate: string;
  maturity: string;
  nominal: number;
  value: number;
};

export const SKARB_SERIES: SkarbSeries[] = [
  { id: 'ds1033', name: 'Skarb Państwa', sub: 'DS1033 · 180 szt. · PLN', rate: 'stałe · 6,00%', maturity: '25.10.2033', nominal: 180000, value: 184878 },
  { id: 'wz1131', name: 'Skarb Państwa', sub: 'WZ1131 · 130 szt. · PLN', rate: 'WIBOR 6M + 0,00 · 3,98%', maturity: '25.11.2031', nominal: 130000, value: 131520 },
];

export const SKARB_SUMMARY = {
  value: 316398,
  share: '7,5% wartości całego portfela',
  odsetki12m: 16760.5,
};

/** Wyplaty odsetek XI 2025 – X 2026 (wykres w „Analizie portfela”). */
export const SKARB_INTEREST_12M = [
  { label: 'XI 2025', value: 3256.5 },
  { label: 'XII 2025', value: 0 },
  { label: 'I 2026', value: 0 },
  { label: 'II 2026', value: 0 },
  { label: 'III 2026', value: 0 },
  { label: 'IV 2026', value: 0 },
  { label: 'V 2026', value: 2704 },
  { label: 'VI 2026', value: 0 },
  { label: 'VII 2026', value: 0 },
  { label: 'VIII 2026', value: 0 },
  { label: 'IX 2026', value: 0 },
  { label: 'X 2026', value: 10800 },
];

export const SKARB_RESULT = {
  irr: '+4,72%',
  value: '+22 940,50 PLN',
  parts: [
    { label: 'Odsetki (brutto)', value: '+16 760,50 PLN' },
    { label: 'Zmiana wyceny', value: '+6 380,00 PLN' },
    { label: 'Prowizje', value: '−200,00 PLN', negative: true },
  ],
};

/** Przeplywy na 12 miesiecy (XI 2026 – X 2027) i wykupy pozniej. */
export const SKARB_FLOWS = [
  { label: 'XI', full: 'listopad 2026', nominal: 0, interest: 2574, note: 'WZ1131 — kupon 3,96%, wypłacony 25.11.2026' },
  { label: 'XII', full: 'grudzień 2026', nominal: 0, interest: 0 },
  { label: 'I', full: 'styczeń 2027', nominal: 0, interest: 0 },
  { label: 'II', full: 'luty 2027', nominal: 0, interest: 0 },
  { label: 'III', full: 'marzec 2027', nominal: 0, interest: 0 },
  { label: 'IV', full: 'kwiecień 2027', nominal: 0, interest: 0 },
  { label: 'V', full: 'maj 2027', nominal: 0, interest: 2587, note: 'WZ1131 — kupon 3,98%, ustalony 20.11.2026' },
  { label: 'VI', full: 'czerwiec 2027', nominal: 0, interest: 0 },
  { label: 'VII', full: 'lipiec 2027', nominal: 0, interest: 0 },
  { label: 'VIII', full: 'sierpień 2027', nominal: 0, interest: 0 },
  { label: 'IX', full: 'wrzesień 2027', nominal: 0, interest: 0 },
  { label: 'X', full: 'październik 2027', nominal: 0, interest: 10800, note: 'DS1033 — kupon roczny 6,00%' },
  { label: 'Później', full: 'XI 2027 i później', nominal: 310000, interest: 0, note: 'Wykupy: WZ1131 25.11.2031, DS1033 25.10.2033' },
];

export type SkarbOp = { id: string; date: string; type: string; instrument: string; account: string; amount: string; negative?: boolean; status: string };

export const SKARB_OPS: SkarbOp[] = [
  { id: 'o1', date: '25.11.2026', type: 'Wypłata odsetek', instrument: 'Skarb Państwa, WZ1131', account: 'Maklerski ·6858', amount: '+2 574,00 PLN', status: 'Rozliczone' },
  { id: 'o2', date: '26.10.2026', type: 'Wypłata odsetek', instrument: 'Skarb Państwa, DS1033', account: 'Maklerski ·6858', amount: '+10 800,00 PLN', status: 'Rozliczone' },
  { id: 'o3', date: '25.05.2026', type: 'Wypłata odsetek', instrument: 'Skarb Państwa, WZ1131', account: 'Maklerski ·6858', amount: '+2 704,00 PLN', status: 'Rozliczone' },
  { id: 'o4', date: '25.11.2025', type: 'Wypłata odsetek', instrument: 'Skarb Państwa, WZ1131', account: 'Maklerski ·6858', amount: '+3 256,50 PLN', status: 'Rozliczone' },
  { id: 'o5', date: '27.10.2025', type: 'Wypłata odsetek', instrument: 'Skarb Państwa, DS1033', account: 'Maklerski ·6858', amount: '+10 800,00 PLN', status: 'Rozliczone' },
  { id: 'o6', date: '26.05.2025', type: 'Wypłata odsetek', instrument: 'Skarb Państwa, WZ1131', account: 'Maklerski ·6858', amount: '+3 776,50 PLN', status: 'Rozliczone' },
  { id: 'o7', date: '14.03.2025', type: 'Zakup obligacji', instrument: 'Skarb Państwa, WZ1131', account: 'Maklerski ·6858', amount: '−128 960,00 PLN', negative: true, status: 'Rozliczone' },
  { id: 'o8', date: '07.11.2024', type: 'Zakup obligacji', instrument: 'Skarb Państwa, DS1033', account: 'Maklerski ·6858', amount: '−176 220,00 PLN', negative: true, status: 'Rozliczone' },
];

/* Te same serie w formacie serii obligacji (Serie) — dla „Pełnej tabeli”
   wspolnej z Obligacjami korporacyjnymi. Rentownosc do wykupu per seria
   i wynik 12M per seria: ZALOZENIA SZKICU (sumuja sie do wartosci klasy). */

export const SKARB_SERIE: Serie[] = [
  {
    id: 'ds1033', ticker: 'DS1033', name: 'stałokuponowa', issuer: 'Skarb Państwa', cur: 'PLN', count: 180,
    rate: 5.1, coupon: 6.0, maturity: '25.10.2033', value: 184878, nominal: 180000,
    interest12m: 10800, result12m: 14000, base: 'stałe', nextCoupon: '25.10.2027',
    cost: 176220, interestAll: 21600, interestNow: 21600, couponsPerYear: 1,
  },
  {
    id: 'wz1131', ticker: 'WZ1131', name: 'zmiennokuponowa', issuer: 'Skarb Państwa', cur: 'PLN', count: 130,
    rate: 5.43, coupon: 3.98, maturity: '25.11.2031', value: 131520, nominal: 130000,
    interest12m: 5960.5, result12m: 8940.5, base: 'WIBOR 6M + 0,00', nextCoupon: '25.05.2027',
    cost: 128960, interestAll: 12311, interestNow: 12311, couponsPerYear: 2,
  },
];
