/* Klient z wieloma emitentami (Paweł Kowalski) — te same obligacje co u
   Dawida co do sumy (1 792 922 PLN, odsetki i wynik 12M), ale rozlozone
   na 20 emitentow z udzialami od 3 do 8%: sprawdzian mozaiki i tabeli serii. */

import type { Serie } from './corpV10';

export const CORP_SERIES_MANY: Serie[] = [
  { id: 'mk0', ticker: 'VEH0828', name: 'seria A', issuer: 'VEHIS', cur: 'PLN', count: 86, rate: 7.2, coupon: 7.25, base: 'WIBOR 3M + 3,35', maturity: '08.08.2028', nextCoupon: '08.02.2027', value: 86060, nominal: 85400, interest12m: 1699, result12m: 2955 },
  { id: 'mk1', ticker: 'VEH1128', name: 'seria H2', issuer: 'VEHIS', cur: 'PLN', count: 57, rate: 7.32, coupon: 7.37, base: 'WIBOR 3M + 3,47', maturity: '14.11.2028', nextCoupon: '14.02.2027', value: 57374, nominal: 56900, interest12m: 1152, result12m: 2003 },
  { id: 'mk2', ticker: 'NOR1127', name: 'seria O', issuer: 'Nordvik Development', cur: 'PLN', count: 82, rate: 6.85, coupon: 6.90, base: 'WIBOR 3M + 3,00', maturity: '21.11.2027', nextCoupon: '21.11.2026', value: 81757, nominal: 81100, interest12m: 1536, result12m: 2671 },
  { id: 'mk3', ticker: 'NOR0528', name: 'seria B2', issuer: 'Nordvik Development', cur: 'PLN', count: 55, rate: 6.97, coupon: 7.02, base: 'WIBOR 3M + 3,12', maturity: '22.05.2028', nextCoupon: '22.11.2026', value: 54505, nominal: 54100, interest12m: 1042, result12m: 1812 },
  { id: 'mk4', ticker: 'VIC0329', name: 'seria I', issuer: 'Victoria Dom', cur: 'PLN', count: 126, rate: 7.4, coupon: 7.45, base: 'WIBOR 3M + 3,55', maturity: '03.03.2029', nextCoupon: '03.12.2026', value: 125505, nominal: 124500, interest12m: 2547, result12m: 4430 },
  { id: 'mk5', ticker: 'DEK0528', name: 'seria P', issuer: 'Dekpol', cur: 'PLN', count: 73, rate: 8, coupon: 8.05, base: 'WIBOR 3M + 4,15', maturity: '16.05.2028', nextCoupon: '16.02.2027', value: 73151, nominal: 72600, interest12m: 1605, result12m: 2791 },
  { id: 'mk6', ticker: 'DEK0228', name: 'seria C2', issuer: 'Dekpol', cur: 'PLN', count: 49, rate: 8.12, coupon: 8.17, base: 'WIBOR 3M + 4,27', maturity: '28.02.2028', nextCoupon: '28.11.2026', value: 48768, nominal: 48400, interest12m: 1086, result12m: 1889 },
  { id: 'mk7', ticker: 'PRA1227', name: 'seria J', issuer: 'PragmaGO', cur: 'PLN', count: 117, rate: 6.75, coupon: 6.80, base: 'WIBOR 3M + 2,90', maturity: '29.12.2027', nextCoupon: '29.12.2026', value: 116540, nominal: 115600, interest12m: 2157, result12m: 3752 },
  { id: 'mk8', ticker: 'BAL1128', name: 'seria Q', issuer: 'Baltis Logistics', cur: 'PLN', count: 104, rate: 7.85, coupon: 7.90, base: 'WIBOR 3M + 4,00', maturity: '14.11.2028', nextCoupon: '14.02.2027', value: 103989, nominal: 103200, interest12m: 2238, result12m: 3894 },
  { id: 'mk9', ticker: 'ORL0528', name: 'seria D', issuer: 'Orlik Capital', cur: 'PLN', count: 99, rate: 7.3, coupon: 7.35, base: 'WIBOR 3M + 3,45', maturity: '22.05.2028', nextCoupon: '22.11.2026', value: 98611, nominal: 97800, interest12m: 1974, result12m: 3434 },
  { id: 'mk10', ticker: 'WAW0928', name: 'seria K', issuer: 'Wawel Leasing', cur: 'PLN', count: 93, rate: 7.1, coupon: 7.15, base: 'WIBOR 3M + 3,25', maturity: '30.09.2028', nextCoupon: '30.12.2026', value: 93232, nominal: 92500, interest12m: 1815, result12m: 3157 },
  { id: 'mk11', ticker: 'SUD0228', name: 'seria R', issuer: 'Sudety Energia', cur: 'PLN', count: 88, rate: 7.44, coupon: 7.49, base: 'WIBOR 3M + 3,59', maturity: '28.02.2028', nextCoupon: '28.11.2026', value: 87853, nominal: 87200, interest12m: 1792, result12m: 3118 },
  { id: 'mk12', ticker: 'MAZ0527', name: 'seria E', issuer: 'Mazur Development', cur: 'PLN', count: 82, rate: 7.7, coupon: 7.75, base: 'WIBOR 3M + 3,85', maturity: '14.05.2027', nextCoupon: '14.02.2027', value: 82474, nominal: 81800, interest12m: 1741, result12m: 3029 },
  { id: 'mk13', ticker: 'KAM0329', name: 'seria L', issuer: 'Kampinos Finance', cur: 'PLN', count: 77, rate: 8.1, coupon: 8.15, base: 'WIBOR 3M + 4,25', maturity: '15.03.2029', nextCoupon: '15.12.2026', value: 77096, nominal: 76500, interest12m: 1712, result12m: 2979 },
  { id: 'mk14', ticker: 'GRU1027', name: 'seria S', issuer: 'Grunwald Invest', cur: 'PLN', count: 74, rate: 7.6, coupon: 7.65, base: 'WIBOR 3M + 3,75', maturity: '20.10.2027', nextCoupon: '20.01.2027', value: 73510, nominal: 72900, interest12m: 1532, result12m: 2665 },
  { id: 'mk15', ticker: 'WAR0628', name: 'seria F', issuer: 'Warta Rental', cur: 'PLN', count: 70, rate: 6.95, coupon: 7.00, base: 'WIBOR 3M + 3,10', maturity: '30.06.2028', nextCoupon: '30.12.2026', value: 69924, nominal: 69400, interest12m: 1333, result12m: 2318 },
  { id: 'mk16', ticker: 'BIE1227', name: 'seria M', issuer: 'Bielik Agro', cur: 'PLN', count: 65, rate: 8.35, coupon: 8.40, base: 'WIBOR 3M + 4,50', maturity: '12.12.2027', nextCoupon: '12.12.2026', value: 64545, nominal: 64000, interest12m: 1478, result12m: 2571 },
  { id: 'mk17', ticker: 'TAT0429', name: 'seria T', issuer: 'Tatra Fleet', cur: 'PLN', count: 63, rate: 7.25, coupon: 7.30, base: 'WIBOR 3M + 3,40', maturity: '18.04.2029', nextCoupon: '18.01.2027', value: 62752, nominal: 62200, interest12m: 1247, result12m: 2170 },
  { id: 'mk18', ticker: 'NOT0827', name: 'seria G', issuer: 'Notecka Solar', cur: 'PLN', count: 59, rate: 7.9, coupon: 7.95, base: 'WIBOR 3M + 4,05', maturity: '25.08.2027', nextCoupon: '25.11.2026', value: 59166, nominal: 58700, interest12m: 1282, result12m: 2229 },
  { id: 'mk19', ticker: 'POM0129', name: 'seria N', issuer: 'Pomorze Housing', cur: 'PLN', count: 57, rate: 6.8, coupon: 6.85, base: 'WIBOR 3M + 2,95', maturity: '31.01.2029', nextCoupon: '31.01.2027', value: 57374, nominal: 56900, interest12m: 1070, result12m: 1861 },
  { id: 'mk20', ticker: 'RAW0728', name: 'seria A', issuer: 'Rawa Trade', cur: 'PLN', count: 56, rate: 8.05, coupon: 8.10, base: 'WIBOR 3M + 4,20', maturity: '10.07.2028', nextCoupon: '10.01.2027', value: 55581, nominal: 55100, interest12m: 1227, result12m: 2134 },
  { id: 'mk21', ticker: 'POL1127', name: 'seria H', issuer: 'Polmax Energia', cur: 'PLN', count: 54, rate: 7.15, coupon: 7.20, base: 'WIBOR 3M + 3,30', maturity: '05.11.2027', nextCoupon: '05.02.2027', value: 53787, nominal: 53400, interest12m: 1053, result12m: 1834 },
  { id: 'mkcvh', ticker: 'CVH1226', name: 'seria P2026B', issuer: 'Cavatina Holding', cur: 'EUR', count: 24, rate: 6.8, coupon: 6.7, base: 'EURIBOR 3M + 4,70', maturity: '18.12.2026', nextCoupon: '18.12.2026', value: 109368, nominal: 108500, interest12m: 1422, result12m: 2844, curValue: 23694, curNominal: 23504, curInterest12m: 308, curResult12m: 616 },
];

/* Katarzyna Lewandowska — jedna seria jednego emitenta. Liczby jak na jej
   portfelu: 612 400 PLN, rentownosc 7,85%, kupon 7,70%, wykup 15.03.2027. */
export const CORP_SERIES_ONE: Serie[] = [
  { id: 'kl1', ticker: 'VEH0327', name: 'seria L', issuer: 'VEHIS', cur: 'PLN', count: 610, rate: 7.85, coupon: 7.7, base: 'WIBOR 3M + 3,80', maturity: '15.03.2027', nextCoupon: '15.12.2026', value: 612400, nominal: 610000, interest12m: 41260, result12m: 44820 },
];
