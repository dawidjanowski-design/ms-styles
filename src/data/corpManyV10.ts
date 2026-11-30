/* Klient z wieloma emitentami (Paweł Kowalski) — te same obligacje co u
   Dawida co do sumy (1 792 922 PLN, odsetki i wynik 12M), ale rozlozone na
   20 emitentow: sprawdzian mozaiki i tabeli serii przy duzym portfelu. */

import { CORP_SERIES, type Serie } from './corpV10';

export const CORP_SERIES_MANY: Serie[] = [
  { id: 'mk0', ticker: 'VEH1128', name: 'seria A', issuer: 'VEHIS', cur: 'PLN', count: 156, rate: 7.85, coupon: 7.90, maturity: '14.11.2028', value: 156000, nominal: 154800, interest12m: 3363, result12m: 5818 },
  { id: 'mk1', ticker: 'VEH0329', name: 'seria H2', issuer: 'VEHIS', cur: 'PLN', count: 104, rate: 7.97, coupon: 8.02, maturity: '15.03.2029', value: 104000, nominal: 103200, interest12m: 2276, result12m: 3938 },
  { id: 'mk2', ticker: 'NOR0528', name: 'seria O', issuer: 'Nordvik Development', cur: 'PLN', count: 108, rate: 7.3, coupon: 7.35, maturity: '22.05.2028', value: 108000, nominal: 107100, interest12m: 2165, result12m: 3746 },
  { id: 'mk3', ticker: 'NOR1027', name: 'seria B2', issuer: 'Nordvik Development', cur: 'PLN', count: 72, rate: 7.42, coupon: 7.47, maturity: '20.10.2027', value: 72000, nominal: 71400, interest12m: 1467, result12m: 2538 },
  { id: 'mk4', ticker: 'VIC0928', name: 'seria I', issuer: 'Victoria Dom', cur: 'PLN', count: 150, rate: 7.1, coupon: 7.15, maturity: '30.09.2028', value: 150000, nominal: 148800, interest12m: 2925, result12m: 5060 },
  { id: 'mk5', ticker: 'DEK0228', name: 'seria P', issuer: 'Dekpol', cur: 'PLN', count: 78, rate: 7.44, coupon: 7.49, maturity: '28.02.2028', value: 78000, nominal: 77400, interest12m: 1594, result12m: 2757 },
  { id: 'mk6', ticker: 'DEK1227', name: 'seria C2', issuer: 'Dekpol', cur: 'PLN', count: 52, rate: 7.56, coupon: 7.61, maturity: '12.12.2027', value: 52000, nominal: 51600, interest12m: 1080, result12m: 1868 },
  { id: 'mk7', ticker: 'PRA0527', name: 'seria J', issuer: 'PragmaGO', cur: 'PLN', count: 115, rate: 7.7, coupon: 7.75, maturity: '14.05.2027', value: 115000, nominal: 114100, interest12m: 2432, result12m: 4207 },
  { id: 'mk8', ticker: 'BAL0329', name: 'seria Q', issuer: 'Baltis Logistics', cur: 'PLN', count: 105, rate: 8.1, coupon: 8.15, maturity: '15.03.2029', value: 105000, nominal: 104200, interest12m: 2336, result12m: 4041 },
  { id: 'mk9', ticker: 'ORL1027', name: 'seria D', issuer: 'Orlik Capital', cur: 'PLN', count: 95, rate: 7.6, coupon: 7.65, maturity: '20.10.2027', value: 95000, nominal: 94200, interest12m: 1983, result12m: 3430 },
  { id: 'mk10', ticker: 'WAW0628', name: 'seria K', issuer: 'Wawel Leasing', cur: 'PLN', count: 85, rate: 6.95, coupon: 7.00, maturity: '30.06.2028', value: 85000, nominal: 84300, interest12m: 1622, result12m: 2807 },
  { id: 'mk11', ticker: 'SUD1227', name: 'seria R', issuer: 'Sudety Energia', cur: 'PLN', count: 78, rate: 8.35, coupon: 8.40, maturity: '12.12.2027', value: 78000, nominal: 77400, interest12m: 1789, result12m: 3095 },
  { id: 'mk12', ticker: 'MAZ0429', name: 'seria E', issuer: 'Mazur Development', cur: 'PLN', count: 70, rate: 7.25, coupon: 7.30, maturity: '18.04.2029', value: 70000, nominal: 69400, interest12m: 1394, result12m: 2411 },
  { id: 'mk13', ticker: 'KAM0827', name: 'seria L', issuer: 'Kampinos Finance', cur: 'PLN', count: 62, rate: 7.9, coupon: 7.95, maturity: '25.08.2027', value: 62000, nominal: 61500, interest12m: 1345, result12m: 2327 },
  { id: 'mk14', ticker: 'GRU0129', name: 'seria S', issuer: 'Grunwald Invest', cur: 'PLN', count: 55, rate: 6.8, coupon: 6.85, maturity: '31.01.2029', value: 55000, nominal: 54600, interest12m: 1027, result12m: 1777 },
  { id: 'mk15', ticker: 'WAR0728', name: 'seria F', issuer: 'Warta Rental', cur: 'PLN', count: 48, rate: 8.05, coupon: 8.10, maturity: '10.07.2028', value: 48000, nominal: 47600, interest12m: 1061, result12m: 1836 },
  { id: 'mk16', ticker: 'BIE1127', name: 'seria M', issuer: 'Bielik Agro', cur: 'PLN', count: 42, rate: 7.15, coupon: 7.20, maturity: '05.11.2027', value: 42000, nominal: 41700, interest12m: 825, result12m: 1427 },
  { id: 'mk17', ticker: 'TAT0929', name: 'seria T', issuer: 'Tatra Fleet', cur: 'PLN', count: 36, rate: 7.55, coupon: 7.60, maturity: '19.09.2029', value: 36000, nominal: 35700, interest12m: 746, result12m: 1291 },
  { id: 'mk18', ticker: 'NOT0328', name: 'seria G', issuer: 'Notecka Solar', cur: 'PLN', count: 30, rate: 8.4, coupon: 8.45, maturity: '27.03.2028', value: 30000, nominal: 29800, interest12m: 692, result12m: 1197 },
  { id: 'mk19', ticker: 'POM0629', name: 'seria N', issuer: 'Pomorze Housing', cur: 'PLN', count: 24, rate: 6.9, coupon: 6.95, maturity: '14.06.2029', value: 24000, nominal: 23800, interest12m: 455, result12m: 787 },
  { id: 'mk20', ticker: 'RAW0228', name: 'seria A', issuer: 'Rawa Trade', cur: 'PLN', count: 16, rate: 7.75, coupon: 7.80, maturity: '22.02.2028', value: 15922, nominal: 15800, interest12m: 339, result12m: 586 },
  { id: 'mk21', ticker: 'POL0129', name: 'seria H', issuer: 'Polmax Energia', cur: 'PLN', count: 12, rate: 6.9, coupon: 6.95, maturity: '17.01.2029', value: 12000, nominal: 11900, interest12m: 224, result12m: 396 },
  ...CORP_SERIES.filter((s) => s.cur === 'EUR'),
];
