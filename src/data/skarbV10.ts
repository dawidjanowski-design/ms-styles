/* Obligacje skarbowe w stylistyce nr 13 — dane do ekranu klasy (szkic B05 w Figmie).
   Z prototypu: wartosc 316 398 PLN (Portfel), serie DS1033 i WZ1131 (rachunek Glowny).
   Kupony i terminy wg komunikatow MF (gov.pl/finanse, „Kupony”): DS1033 6,00% rocznie
   (60,00 zl/szt., 25.10); WZ1131 WIBOR 6M, polroczne 25.05/25.11 — 5,81% (29,05 zl),
   5,01% (25,05), 4,16% (20,80), 3,96% (19,80), biezacy okres 25.11.2026–25.05.2027 3,98% (19,90).
   ZALOZENIA SZKICU (do potwierdzenia): liczba sztuk, daty i ceny zakupu, wartosci biezace serii,
   rentownosc per seria, zmiana wyceny, prowizje i stopa zwrotu 12M. Odsetki brutto. */

import type { Serie } from './corpV10';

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

export type SkarbClosed = { id: string; name: string; sub: string; period: string; periodSub: string; rate: string; invested: string; received: string; result: string; irr: string };
export type SkarbFlow = { label: string; full: string; nominal: number; interest: number; note?: string };

export type SkarbData = {
  serie: Serie[];
  summary: { value: number; share: string; odsetki12m: number };
  interest12m: { label: string; value: number }[];
  result: { irr: string; value: string; parts: { label: string; value: string; negative?: boolean }[] };
  flows: SkarbFlow[];
  ops: SkarbOp[];
  closed: SkarbClosed[];
  konta: { id: string; name: string; number: string; meta?: string }[];
};

export const SKARB_DJ: SkarbData = {
  serie: SKARB_SERIE,
  summary: SKARB_SUMMARY,
  interest12m: SKARB_INTEREST_12M,
  result: SKARB_RESULT,
  flows: SKARB_FLOWS,
  ops: SKARB_OPS,
  closed: [],
  konta: [{ id: 'glowny', name: 'Główny', number: '00-00-006858', meta: '2 serie' }],
};

/* Paweł Kowalski (pk) — ten sam portfel co Dawid (316 398 PLN w skarbowych), ale rozbity
   na 8 serii na trzech rachunkach, z dwiema zamknietymi pozycjami.
   Parametry serii wg MF (oprocentowanie, terminy, kupony 2025–2027 dla WZ jak wyzej;
   DS0432 1,75%, DS1034 5,00%, PS0527 3,75%, PS0728 7,50%). ZALOZENIA: sztuki, ceny
   i daty zakupu, wartosci biezace, rentownosc per seria, wycena i prowizje, IRR,
   kwoty zamknietych pozycji. */
const ser = (
  id: string, ticker: string, fixed: boolean, coupon: number, count: number, value: number,
  maturity: string, nextCoupon: string, perYear: number, rate: number, interest12m: number, account: string,
): Serie => ({
  id, ticker, name: fixed ? 'stałokuponowa' : 'zmiennokuponowa', issuer: 'Skarb Państwa', cur: 'PLN', count,
  rate, coupon, maturity, value, nominal: count * 1000, interest12m, result12m: Math.round((interest12m + (3940 * count * 1000) / 321000) * 100) / 100,
  base: fixed ? 'stałe' : 'WIBOR 6M + 0,00', nextCoupon, couponsPerYear: perYear,
  cost: Math.round(count * 1000 * 0.985), interestAll: interest12m * 2, interestNow: interest12m * 2,
  accounts: [{ account, count, value }],
});

export const SKARB_PK: SkarbData = {
  serie: [
    ser('pk-ds1033', 'DS1033', true, 6.0, 60, 61620, '25.10.2033', '25.10.2027', 1, 5.12, 3600, 'Maklerski ·6858'),
    ser('pk-wz1131', 'WZ1131', false, 3.98, 50, 50400, '25.11.2031', '25.05.2027', 2, 5.43, 2292.5, 'Maklerski ·6858'),
    ser('pk-ds0432', 'DS0432', true, 1.75, 50, 42000, '25.04.2032', '25.04.2027', 1, 5.21, 875, 'IKE ·7431'),
    ser('pk-wz0533', 'WZ0533', false, 3.98, 40, 40200, '25.05.2033', '25.05.2027', 2, 5.48, 1834, 'IKE ·7431'),
    ser('pk-ds1034', 'DS1034', true, 5.0, 40, 39560, '25.10.2034', '25.10.2027', 1, 5.18, 2000, 'Maklerski ·6858'),
    ser('pk-wz1129', 'WZ1129', false, 3.98, 31, 31698, '25.11.2029', '25.05.2027', 2, 5.31, 1421.35, 'OKI ·9120'),
    ser('pk-ps0527', 'PS0527', true, 3.75, 30, 29880, '25.05.2027', '25.05.2027', 1, 4.12, 1125, 'Maklerski ·6858'),
    ser('pk-ps0728', 'PS0728', true, 7.5, 20, 21040, '25.07.2028', '25.07.2027', 1, 4.55, 1500, 'OKI ·9120'),
  ],
  summary: { value: 316398, share: '7,5% wartości całego portfela', odsetki12m: 14647.85 },
  interest12m: [
    { label: 'XI 2025', value: 3031.05 }, { label: 'XII 2025', value: 0 }, { label: 'I 2026', value: 0 },
    { label: 'II 2026', value: 0 }, { label: 'III 2026', value: 0 }, { label: 'IV 2026', value: 875 },
    { label: 'V 2026', value: 3641.8 }, { label: 'VI 2026', value: 0 }, { label: 'VII 2026', value: 1500 },
    { label: 'VIII 2026', value: 0 }, { label: 'IX 2026', value: 0 }, { label: 'X 2026', value: 5600 },
  ],
  result: {
    irr: '+4,95%',
    value: '+18 587,85 PLN',
    parts: [
      { label: 'Odsetki (brutto)', value: '+14 647,85 PLN' },
      { label: 'Zmiana wyceny', value: '+4 120,00 PLN' },
      { label: 'Prowizje', value: '−180,00 PLN', negative: true },
    ],
  },
  flows: [
    { label: 'XI', full: 'listopad 2026', nominal: 40000, interest: 3187.8, note: 'Wykup WZ1126 i kupony WZ (3,96%)' },
    { label: 'XII', full: 'grudzień 2026', nominal: 0, interest: 0 },
    { label: 'I', full: 'styczeń 2027', nominal: 0, interest: 0 },
    { label: 'II', full: 'luty 2027', nominal: 0, interest: 0 },
    { label: 'III', full: 'marzec 2027', nominal: 0, interest: 0 },
    { label: 'IV', full: 'kwiecień 2027', nominal: 0, interest: 875, note: 'DS0432 — kupon roczny 1,75%' },
    { label: 'V', full: 'maj 2027', nominal: 30000, interest: 3532.9, note: 'Wykup PS0527, jej kupon i kupony WZ (3,98%)' },
    { label: 'VI', full: 'czerwiec 2027', nominal: 0, interest: 0 },
    { label: 'VII', full: 'lipiec 2027', nominal: 0, interest: 1500, note: 'PS0728 — kupon roczny 7,50%' },
    { label: 'VIII', full: 'sierpień 2027', nominal: 0, interest: 0 },
    { label: 'IX', full: 'wrzesień 2027', nominal: 0, interest: 0 },
    { label: 'X', full: 'październik 2027', nominal: 0, interest: 5600, note: 'DS1033 i DS1034 — kupony roczne' },
    { label: 'Później', full: 'XI 2027 i później', nominal: 291000, interest: 0, note: 'Wykupy od 25.07.2028 (PS0728) do 25.10.2034 (DS1034)' },
  ],
  ops: [
    { id: 'p1', date: '25.11.2026', type: 'Wykup obligacji', instrument: 'Skarb Państwa, WZ1126', account: 'Maklerski ·6858', amount: '+40 000,00 PLN', status: 'Rozliczone' },
    { id: 'p2', date: '25.11.2026', type: 'Wypłata odsetek', instrument: 'Skarb Państwa, WZ1126', account: 'Maklerski ·6858', amount: '+792,00 PLN', status: 'Rozliczone' },
    { id: 'p3', date: '25.11.2026', type: 'Wypłata odsetek', instrument: 'Skarb Państwa, WZ1131', account: 'Maklerski ·6858', amount: '+990,00 PLN', status: 'Rozliczone' },
    { id: 'p4', date: '25.11.2026', type: 'Wypłata odsetek', instrument: 'Skarb Państwa, WZ0533', account: 'IKE ·7431', amount: '+792,00 PLN', status: 'Rozliczone' },
    { id: 'p5', date: '25.11.2026', type: 'Wypłata odsetek', instrument: 'Skarb Państwa, WZ1129', account: 'OKI ·9120', amount: '+613,80 PLN', status: 'Rozliczone' },
    { id: 'p6', date: '26.10.2026', type: 'Wypłata odsetek', instrument: 'Skarb Państwa, DS1033', account: 'Maklerski ·6858', amount: '+3 600,00 PLN', status: 'Rozliczone' },
    { id: 'p7', date: '26.10.2026', type: 'Wypłata odsetek', instrument: 'Skarb Państwa, DS1034', account: 'Maklerski ·6858', amount: '+2 000,00 PLN', status: 'Rozliczone' },
    { id: 'p8', date: '27.07.2026', type: 'Wypłata odsetek', instrument: 'Skarb Państwa, PS0728', account: 'OKI ·9120', amount: '+1 500,00 PLN', status: 'Rozliczone' },
    { id: 'p9', date: '25.05.2026', type: 'Wypłata odsetek', instrument: 'Skarb Państwa, PS0527', account: 'Maklerski ·6858', amount: '+1 125,00 PLN', status: 'Rozliczone' },
    { id: 'p10', date: '27.04.2026', type: 'Wypłata odsetek', instrument: 'Skarb Państwa, DS0432', account: 'IKE ·7431', amount: '+875,00 PLN', status: 'Rozliczone' },
    { id: 'p11', date: '12.02.2026', type: 'Zakup obligacji', instrument: 'Skarb Państwa, DS1034', account: 'Maklerski ·6858', amount: '−39 380,00 PLN', negative: true, status: 'Rozliczone' },
    { id: 'p12', date: '27.10.2025', type: 'Wykup obligacji', instrument: 'Skarb Państwa, OK1025', account: 'IKE ·7431', amount: '+25 000,00 PLN', status: 'Rozliczone' },
    { id: 'p13', date: '18.06.2025', type: 'Zakup obligacji', instrument: 'Skarb Państwa, PS0728', account: 'OKI ·9120', amount: '−21 260,00 PLN', negative: true, status: 'Rozliczone' },
    { id: 'p14', date: '14.03.2025', type: 'Zakup obligacji', instrument: 'Skarb Państwa, WZ1131', account: 'Maklerski ·6858', amount: '−49 600,00 PLN', negative: true, status: 'Rozliczone' },
  ],
  closed: [
    { id: 'c1', name: 'Skarb Państwa, WZ1126', sub: 'Maklerski ·6858 · 3 transakcje', period: '04.2023 – 11.2026', periodSub: '3 lata 7 mies.', rate: 'WIBOR 6M + 0,00', invested: '39 600,00 PLN', received: '47 496,00 PLN', result: '+7 896,00 PLN', irr: '5,62%' },
    { id: 'c2', name: 'Skarb Państwa, OK1025', sub: 'IKE ·7431 · 2 transakcje', period: '03.2024 – 10.2025', periodSub: '1 rok 7 mies.', rate: 'zerokuponowa', invested: '23 100,00 PLN', received: '25 000,00 PLN', result: '+1 900,00 PLN', irr: '5,12%' },
  ],
  konta: [
    { id: 'glowny', name: 'Główny', number: '00-00-006858', meta: '4 serie' },
    { id: 'oki', name: 'OKI', number: '00-00-009120', meta: '2 serie' },
    { id: 'ike', name: 'IKE', number: '00-00-007431', meta: '2 serie' },
  ],
};

export const skarbDane = (client?: string): SkarbData => (client === 'pk' ? SKARB_PK : SKARB_DJ);
