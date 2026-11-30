/* Klient z wieloma emitentami (Paweł Kowalski) — te same obligacje co u
   Dawida co do sumy (1 792 922 PLN, odsetki i wynik 12M), ale rozlozone na
   20 emitentow: sprawdzian mozaiki i tabeli serii przy duzym portfelu. */

import { CORP_SERIES, type Serie } from './corpV10';

export const CORP_SERIES_MANY: Serie[] = [
  { id: 'mk0', ticker: 'VEH1128', name: 'seria A', issuer: 'VEHIS', cur: 'PLN', count: 228, rate: 7.85, coupon: 7.90, maturity: '14.11.2028', value: 228000, nominal: 226200, interest12m: 4892, result12m: 8464 },
  { id: 'mk1', ticker: 'VEH0329', name: 'seria H2', issuer: 'VEHIS', cur: 'PLN', count: 152, rate: 7.97, coupon: 8.02, maturity: '15.03.2029', value: 152000, nominal: 150800, interest12m: 3311, result12m: 5729 },
  { id: 'mk2', ticker: 'NOR0528', name: 'seria O', issuer: 'Nordvik Development', cur: 'PLN', count: 156, rate: 7.3, coupon: 7.35, maturity: '22.05.2028', value: 156000, nominal: 154800, interest12m: 3113, result12m: 5386 },
  { id: 'mk3', ticker: 'NOR1027', name: 'seria B2', issuer: 'Nordvik Development', cur: 'PLN', count: 104, rate: 7.42, coupon: 7.47, maturity: '20.10.2027', value: 104000, nominal: 103200, interest12m: 2109, result12m: 3650 },
  { id: 'mk4', ticker: 'VIC0928', name: 'seria I', issuer: 'Victoria Dom', cur: 'PLN', count: 200, rate: 7.1, coupon: 7.15, maturity: '30.09.2028', value: 200000, nominal: 198400, interest12m: 3881, result12m: 6716 },
  { id: 'mk5', ticker: 'DEK0228', name: 'seria P', issuer: 'Dekpol', cur: 'PLN', count: 114, rate: 7.44, coupon: 7.49, maturity: '28.02.2028', value: 114000, nominal: 113100, interest12m: 2318, result12m: 4011 },
  { id: 'mk6', ticker: 'DEK1227', name: 'seria C2', issuer: 'Dekpol', cur: 'PLN', count: 76, rate: 7.56, coupon: 7.61, maturity: '12.12.2027', value: 76000, nominal: 75400, interest12m: 1570, result12m: 2717 },
  { id: 'mk7', ticker: 'PRA0527', name: 'seria J', issuer: 'PragmaGO', cur: 'PLN', count: 170, rate: 7.7, coupon: 7.75, maturity: '14.05.2027', value: 170000, nominal: 168600, interest12m: 3578, result12m: 6191 },
  { id: 'mk8', ticker: 'BAL0329', name: 'seria Q', issuer: 'Baltis Logistics', cur: 'PLN', count: 163, rate: 8.1, coupon: 8.15, maturity: '15.03.2029', value: 162922, nominal: 161600, interest12m: 3607, result12m: 6241 },
  { id: 'mk9', ticker: 'ORL1027', name: 'seria D', issuer: 'Orlik Capital', cur: 'PLN', count: 155, rate: 7.6, coupon: 7.65, maturity: '20.10.2027', value: 155000, nominal: 153800, interest12m: 3220, result12m: 5571 },
  { id: 'mk10', ticker: 'WAW0628', name: 'seria K', issuer: 'Wawel Leasing', cur: 'PLN', count: 9, rate: 6.95, coupon: 7.00, maturity: '30.06.2028', value: 9000, nominal: 8900, interest12m: 171, result12m: 296 },
  { id: 'mk11', ticker: 'SUD1227', name: 'seria R', issuer: 'Sudety Energia', cur: 'PLN', count: 9, rate: 8.35, coupon: 8.40, maturity: '12.12.2027', value: 8500, nominal: 8400, interest12m: 194, result12m: 336 },
  { id: 'mk12', ticker: 'MAZ0429', name: 'seria E', issuer: 'Mazur Development', cur: 'PLN', count: 8, rate: 7.25, coupon: 7.30, maturity: '18.04.2029', value: 8000, nominal: 7900, interest12m: 159, result12m: 274 },
  { id: 'mk13', ticker: 'KAM0827', name: 'seria L', issuer: 'Kampinos Finance', cur: 'PLN', count: 8, rate: 7.9, coupon: 7.95, maturity: '25.08.2027', value: 7500, nominal: 7400, interest12m: 162, result12m: 280 },
  { id: 'mk14', ticker: 'GRU0129', name: 'seria S', issuer: 'Grunwald Invest', cur: 'PLN', count: 7, rate: 6.8, coupon: 6.85, maturity: '31.01.2029', value: 7000, nominal: 6900, interest12m: 130, result12m: 225 },
  { id: 'mk15', ticker: 'WAR0728', name: 'seria F', issuer: 'Warta Rental', cur: 'PLN', count: 7, rate: 8.05, coupon: 8.10, maturity: '10.07.2028', value: 6500, nominal: 6400, interest12m: 143, result12m: 247 },
  { id: 'mk16', ticker: 'BIE1127', name: 'seria M', issuer: 'Bielik Agro', cur: 'PLN', count: 6, rate: 7.15, coupon: 7.20, maturity: '05.11.2027', value: 6000, nominal: 6000, interest12m: 117, result12m: 203 },
  { id: 'mk17', ticker: 'TAT0929', name: 'seria T', issuer: 'Tatra Fleet', cur: 'PLN', count: 6, rate: 7.55, coupon: 7.60, maturity: '19.09.2029', value: 5500, nominal: 5500, interest12m: 114, result12m: 196 },
  { id: 'mk18', ticker: 'NOT0328', name: 'seria G', issuer: 'Notecka Solar', cur: 'PLN', count: 5, rate: 8.4, coupon: 8.45, maturity: '27.03.2028', value: 5000, nominal: 5000, interest12m: 115, result12m: 199 },
  { id: 'mk19', ticker: 'POM0629', name: 'seria N', issuer: 'Pomorze Housing', cur: 'PLN', count: 5, rate: 6.9, coupon: 6.95, maturity: '14.06.2029', value: 4500, nominal: 4500, interest12m: 85, result12m: 147 },
  { id: 'mk20', ticker: 'RAW0228', name: 'seria A', issuer: 'Rawa Trade', cur: 'PLN', count: 4, rate: 7.75, coupon: 7.80, maturity: '22.02.2028', value: 4000, nominal: 4000, interest12m: 85, result12m: 147 },
  { id: 'mk21', ticker: 'POL0129', name: 'seria H', issuer: 'Polmax Energia', cur: 'PLN', count: 4, rate: 6.9, coupon: 6.95, maturity: '17.01.2029', value: 3500, nominal: 3500, interest12m: 66, result12m: 114 },
  ...CORP_SERIES.filter((s) => s.cur === 'EUR'),
];
