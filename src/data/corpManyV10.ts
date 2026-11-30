/* Klient z wieloma emitentami (Paweł Kowalski) — te same obligacje co u
   Dawida co do sumy (1 792 922 PLN, odsetki i wynik 12M), ale rozlozone
   w miare rowno na 15 emitentow: sprawdzian wykresu i tabeli serii. */

import type { Serie } from './corpV10';

export const CORP_SERIES_MANY: Serie[] = [
  { id: 'mk0', ticker: 'VEH1128', name: 'seria A', issuer: 'VEHIS', cur: 'PLN', count: 85, rate: 7.85, coupon: 7.90, maturity: '14.11.2028', value: 85200, nominal: 84500, interest12m: 1812, result12m: 3150 },
  { id: 'mk1', ticker: 'VEH0329', name: 'seria H2', issuer: 'VEHIS', cur: 'PLN', count: 57, rate: 7.97, coupon: 8.02, maturity: '15.03.2029', value: 56800, nominal: 56300, interest12m: 1227, result12m: 2132 },
  { id: 'mk2', ticker: 'NOR0528', name: 'seria O', issuer: 'Nordvik Development', cur: 'PLN', count: 135, rate: 7.3, coupon: 7.35, maturity: '22.05.2028', value: 135000, nominal: 133900, interest12m: 2670, result12m: 4641 },
  { id: 'mk3', ticker: 'VIC0928', name: 'seria B', issuer: 'Victoria Dom', cur: 'PLN', count: 131, rate: 7.1, coupon: 7.15, maturity: '30.09.2028', value: 131000, nominal: 130000, interest12m: 2520, result12m: 4380 },
  { id: 'mk4', ticker: 'DEK0228', name: 'seria I', issuer: 'Dekpol', cur: 'PLN', count: 77, rate: 7.44, coupon: 7.49, maturity: '28.02.2028', value: 76800, nominal: 76200, interest12m: 1548, result12m: 2691 },
  { id: 'mk5', ticker: 'DEK1227', name: 'seria P2', issuer: 'Dekpol', cur: 'PLN', count: 51, rate: 7.56, coupon: 7.61, maturity: '12.12.2027', value: 51200, nominal: 50800, interest12m: 1049, result12m: 1823 },
  { id: 'mk6', ticker: 'PRA0527', name: 'seria C', issuer: 'PragmaGO', cur: 'PLN', count: 124, rate: 7.7, coupon: 7.75, maturity: '14.05.2027', value: 124000, nominal: 123000, interest12m: 2587, result12m: 4496 },
  { id: 'mk7', ticker: 'BAL0329', name: 'seria J', issuer: 'Baltis Logistics', cur: 'PLN', count: 121, rate: 8.1, coupon: 8.15, maturity: '15.03.2029', value: 121000, nominal: 120000, interest12m: 2656, result12m: 4615 },
  { id: 'mk8', ticker: 'ORL1027', name: 'seria Q', issuer: 'Orlik Capital', cur: 'PLN', count: 119, rate: 7.6, coupon: 7.65, maturity: '20.10.2027', value: 119000, nominal: 118000, interest12m: 2451, result12m: 4259 },
  { id: 'mk9', ticker: 'WAW0628', name: 'seria D', issuer: 'Wawel Leasing', cur: 'PLN', count: 117, rate: 6.95, coupon: 7.00, maturity: '30.06.2028', value: 117000, nominal: 116100, interest12m: 2203, result12m: 3829 },
  { id: 'mk10', ticker: 'SUD1227', name: 'seria K', issuer: 'Sudety Energia', cur: 'PLN', count: 115, rate: 8.35, coupon: 8.40, maturity: '12.12.2027', value: 115000, nominal: 114100, interest12m: 2602, result12m: 4522 },
  { id: 'mk11', ticker: 'MAZ0429', name: 'seria R', issuer: 'Mazur Development', cur: 'PLN', count: 113, rate: 7.25, coupon: 7.30, maturity: '18.04.2029', value: 113000, nominal: 112100, interest12m: 2220, result12m: 3858 },
  { id: 'mk12', ticker: 'KAM0827', name: 'seria E', issuer: 'Kampinos Finance', cur: 'PLN', count: 110, rate: 7.9, coupon: 7.95, maturity: '25.08.2027', value: 110000, nominal: 109100, interest12m: 2355, result12m: 4092 },
  { id: 'mk13', ticker: 'GRU0129', name: 'seria L', issuer: 'Grunwald Invest', cur: 'PLN', count: 108, rate: 6.8, coupon: 6.85, maturity: '31.01.2029', value: 108000, nominal: 107100, interest12m: 1990, result12m: 3458 },
  { id: 'mk14', ticker: 'WAR0728', name: 'seria S', issuer: 'Warta Rental', cur: 'PLN', count: 105, rate: 8.05, coupon: 8.10, maturity: '10.07.2028', value: 105000, nominal: 104200, interest12m: 2290, result12m: 3980 },
  { id: 'mk15', ticker: 'POL1127', name: 'seria F', issuer: 'Polmax Energia', cur: 'PLN', count: 100, rate: 7.15, coupon: 7.20, maturity: '05.11.2027', value: 99922, nominal: 99100, interest12m: 1935, result12m: 3364 },
  { id: 'mkcvh', ticker: 'CVH1226', name: 'seria P2026B', issuer: 'Cavatina Holding', cur: 'EUR', count: 27, rate: 6.8, coupon: 6.7, maturity: '18.12.2026', value: 125000, nominal: 124000, interest12m: 1625, result12m: 3250, curValue: 27081, curNominal: 26865, curInterest12m: 352, curResult12m: 704 },
];
