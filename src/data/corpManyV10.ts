/* Klient z wieloma emitentami (Paweł Kowalski) — te same obligacje co u
   Dawida co do sumy (1 792 922 PLN, odsetki i wynik 12M), ale rozlozone
   na 15 emitentow z udzialami od 3,5 do 8%: sprawdzian mozaiki i tabeli serii. */

import type { Serie } from './corpV10';

export const CORP_SERIES_MANY: Serie[] = [
  { id: 'mk0', ticker: 'VEH1128', name: 'seria A', issuer: 'VEHIS', cur: 'PLN', count: 86, rate: 7.85, coupon: 7.90, maturity: '14.11.2028', value: 86060, nominal: 85400, interest12m: 1832, result12m: 3183 },
  { id: 'mk1', ticker: 'VEH0329', name: 'seria H2', issuer: 'VEHIS', cur: 'PLN', count: 57, rate: 7.97, coupon: 8.02, maturity: '15.03.2029', value: 57374, nominal: 56900, interest12m: 1240, result12m: 2155 },
  { id: 'mk2', ticker: 'NOR0528', name: 'seria O', issuer: 'Nordvik Development', cur: 'PLN', count: 143, rate: 7.3, coupon: 7.35, maturity: '22.05.2028', value: 143434, nominal: 142300, interest12m: 2840, result12m: 4934 },
  { id: 'mk3', ticker: 'VIC0928', name: 'seria B', issuer: 'Victoria Dom', cur: 'PLN', count: 140, rate: 7.1, coupon: 7.15, maturity: '30.09.2028', value: 139848, nominal: 138700, interest12m: 2693, result12m: 4679 },
  { id: 'mk4', ticker: 'DEK0228', name: 'seria I', issuer: 'Dekpol', cur: 'PLN', count: 82, rate: 7.44, coupon: 7.49, maturity: '28.02.2028', value: 81757, nominal: 81100, interest12m: 1650, result12m: 2866 },
  { id: 'mk5', ticker: 'DEK1227', name: 'seria P2', issuer: 'Dekpol', cur: 'PLN', count: 55, rate: 7.56, coupon: 7.61, maturity: '12.12.2027', value: 54505, nominal: 54100, interest12m: 1118, result12m: 1942 },
  { id: 'mk6', ticker: 'PRA0527', name: 'seria C', issuer: 'PragmaGO', cur: 'PLN', count: 134, rate: 7.7, coupon: 7.75, maturity: '14.05.2027', value: 134469, nominal: 133400, interest12m: 2808, result12m: 4879 },
  { id: 'mk7', ticker: 'BAL0329', name: 'seria J', issuer: 'Baltis Logistics', cur: 'PLN', count: 127, rate: 8.1, coupon: 8.15, maturity: '15.03.2029', value: 127297, nominal: 126300, interest12m: 2797, result12m: 4859 },
  { id: 'mk8', ticker: 'ORL1027', name: 'seria Q', issuer: 'Orlik Capital', cur: 'PLN', count: 124, rate: 7.6, coupon: 7.65, maturity: '20.10.2027', value: 123712, nominal: 122700, interest12m: 2550, result12m: 4431 },
  { id: 'mk9', ticker: 'WAW0628', name: 'seria D', issuer: 'Wawel Leasing', cur: 'PLN', count: 120, rate: 6.95, coupon: 7.00, maturity: '30.06.2028', value: 120126, nominal: 119200, interest12m: 2264, result12m: 3934 },
  { id: 'mk10', ticker: 'SUD1227', name: 'seria K', issuer: 'Sudety Energia', cur: 'PLN', count: 117, rate: 8.35, coupon: 8.40, maturity: '12.12.2027', value: 116540, nominal: 115600, interest12m: 2639, result12m: 4586 },
  { id: 'mk11', ticker: 'MAZ0429', name: 'seria R', issuer: 'Mazur Development', cur: 'PLN', count: 113, rate: 7.25, coupon: 7.30, maturity: '18.04.2029', value: 112954, nominal: 112100, interest12m: 2221, result12m: 3859 },
  { id: 'mk12', ticker: 'KAM0827', name: 'seria E', issuer: 'Kampinos Finance', cur: 'PLN', count: 108, rate: 7.9, coupon: 7.95, maturity: '25.08.2027', value: 107575, nominal: 106700, interest12m: 2305, result12m: 4005 },
  { id: 'mk13', ticker: 'GRU0129', name: 'seria L', issuer: 'Grunwald Invest', cur: 'PLN', count: 108, rate: 6.8, coupon: 6.85, maturity: '31.01.2029', value: 107575, nominal: 106700, interest12m: 1984, result12m: 3447 },
  { id: 'mk14', ticker: 'WAR0728', name: 'seria S', issuer: 'Warta Rental', cur: 'PLN', count: 86, rate: 8.05, coupon: 8.10, maturity: '10.07.2028', value: 86060, nominal: 85400, interest12m: 1879, result12m: 3265 },
  { id: 'mk15', ticker: 'POL1127', name: 'seria F', issuer: 'Polmax Energia', cur: 'PLN', count: 63, rate: 7.15, coupon: 7.20, maturity: '05.11.2027', value: 62753, nominal: 62300, interest12m: 1219, result12m: 2113 },
  { id: 'mkcvh', ticker: 'CVH1226', name: 'seria P2026B', issuer: 'Cavatina Holding', cur: 'EUR', count: 28, rate: 6.8, coupon: 6.7, maturity: '18.12.2026', value: 130883, nominal: 129800, interest12m: 1701, result12m: 3403, curValue: 28355, curNominal: 28128, curInterest12m: 368, curResult12m: 737 },
];
