/* Karta rachunku w stylistyce nr 10 — tresc z wireframe'u 1130:27 (rachunek
   Glowny). Sumy grup zgadzaja sie z pozycjami rachunku w Portfelu nr 10
   (V10_ACCOUNT_GROUPS): obligacje korporacyjne 1 063 200, skarbowe 316 398,
   FIZ 421 864, FIO 420 610, wolna gotowka 140 366 — razem 2 362 438 PLN. */

export type CashCurrency = { cur: string; amount: string; pln?: string };

export type AccountCashBox = {
  label: string;
  amount: string;
  decimals: string;
  currencies: CashCurrency[];
  note: string;
};

export type AccountPosition = {
  name: string;
  sub: string;
  value: string;
  /** emitent albo seria z wlasna karta w nr 10 */
  link?: { kind: 'issuer' | 'series'; id: string };
};

export type AccountPositionGroup = {
  /** klasa aktywow — kolor kropki z palety nr 2 (META) */
  asset: string;
  name: string;
  total: string;
  positions: AccountPosition[];
};

export type AccountTx = {
  date: string;
  type: string;
  instrument: string;
  amount: string;
  /** wplyw na rachunek — zielona kwota */
  inflow?: boolean;
  status: string;
  tone?: 'partial';
  kind: 'operacja' | 'przeplyw';
  /** transakcja, ktora zamknela pozycje (sprzedaz / odkupienie calosci) */
  closes?: boolean;
};

export type V10AccountDetail = {
  id: string;
  name: string;
  /** maklerski — Wpłać/Wypłać/Przenieś; ike/ikze — Wpłać i wypłata transferowa, limit wpłat */
  type?: 'maklerski' | 'ike' | 'ikze' | 'oki';
  /** OKI: automatyczny transfer nadwyzki na rachunek maklerski */
  transfer?: { on: boolean; facts: { label: string; value: string }[]; last: string };
  /** roczny limit wplat (rachunki emerytalne) */
  limit?: { title: string; sub: string; value: string; left: string; progress: number };
  /** swiezo otwarty rachunek — karta zamiast aktywow i transakcji */
  opened?: { title: string; text: string };
  kind: string;
  number: string;
  amount: string;
  decimals: string;
  cash: AccountCashBox[];
  groups: AccountPositionGroup[];
  transactions: AccountTx[];
};

export const V10_ACCOUNT_DETAIL: Record<string, V10AccountDetail> = {
  glowny: {
    id: 'glowny',
    name: 'Główny',
    kind: 'Rachunek maklerski',
    number: '00-00-006858',
    amount: '2 362 438',
    decimals: ',00 PLN',
    cash: [
      {
        label: 'Wolna gotówka',
        amount: '140 366',
        decimals: ',00 PLN',
        currencies: [
          { cur: 'PLN', amount: '130 166,00' },
          { cur: 'EUR', amount: '2 400,00', pln: '≈ 10 200,00 PLN' },
          { cur: 'USD', amount: '—' },
        ],
        note: 'Dostępne na zlecenia GPW · 130 166,00 PLN',
      },
      {
        label: 'Gotówka zablokowana',
        amount: '12 480',
        decimals: ',00 PLN',
        currencies: [
          { cur: 'PLN', amount: '12 480,00' },
          { cur: 'EUR', amount: '—' },
          { cur: 'USD', amount: '—' },
        ],
        note: 'Zapis na emisję Nordvik Development C · blokada do 23.11.2026',
      },
    ],
    groups: [
      {
        asset: 'corp',
        name: 'Obligacje korporacyjne',
        total: '1 063 200,00 PLN',
        positions: [
          { name: 'Dekpol', sub: '2 serie · C, D', value: '180 000,00 PLN' },
          {
            name: 'VEHIS',
            sub: '1 seria · K',
            value: '320 000,00 PLN',
            link: { kind: 'issuer', id: 'VEHIS' },
          },
          {
            name: 'Victoria Dom',
            sub: '1 seria · B2',
            value: '280 200,00 PLN',
            link: { kind: 'series', id: 'vid0928' },
          },
          { name: 'Nordvik Development', sub: '1 seria · B', value: '230 000,00 PLN' },
          { name: 'Polmax Energia', sub: '1 seria · A', value: '53 000,00 PLN' },
        ],
      },
      {
        /* Makieta pomija skarbowe, ale bez nich grupy nie sumuja sie do
           wartosci rachunku — kwota z pozycji rachunku w Portfelu. */
        asset: 'skarb',
        name: 'Obligacje skarbowe',
        total: '316 398,00 PLN',
        positions: [{ name: 'Skarb Państwa', sub: '2 serie · DS1033, WZ1131', value: '316 398,00 PLN' }],
      },
      {
        asset: 'fiz',
        name: 'Fundusze Inwestycyjne Zamknięte',
        total: '421 864,00 PLN',
        positions: [
          { name: 'Fundusz Obligacji Korporacyjnych FIZ', sub: '120 × 1 432,20 PLN', value: '171 864,00 PLN' },
          { name: 'Fundusz Obligacji Korporacyjnych II FIZ', sub: '100 × 1 000,00 PLN', value: '100 000,00 PLN' },
          { name: 'Fundusz Obligacji Dużych Spółek FIZ', sub: '50 × 1 000,00 PLN', value: '50 000,00 PLN' },
          { name: 'Fundusz Obligacji Strategicznych FIZ', sub: '80 × 1 250,00 PLN', value: '100 000,00 PLN' },
        ],
      },
      {
        asset: 'fio',
        name: 'Fundusze Inwestycyjne Otwarte',
        total: '420 610,00 PLN',
        positions: [
          {
            name: 'Generali Obligacji Uniwersalny (Esaliens Parasol FIO)',
            sub: '4 206,10 × 100,00 PLN',
            value: '420 610,00 PLN',
          },
        ],
      },
    ],
    transactions: [
      { date: '05.10.2026', type: 'Sprzedaż obligacji', instrument: 'VEHIS, seria M', amount: '+41 226,00 PLN', inflow: true, status: 'W rozliczeniu', tone: 'partial', kind: 'operacja' },
      { date: '02.10.2026', type: 'Zapis na obligacje', instrument: 'Dekpol, seria C', amount: '−50 118,00 PLN', status: 'Środki zablokowane', tone: 'partial', kind: 'operacja' },
      { date: '15.09.2026', type: 'Nabycie jednostek', instrument: 'Generali Obligacji Uniwersalny (Esaliens Parasol FIO)', amount: '−50 000,00 PLN', status: 'Rozliczone', kind: 'operacja' },
      { date: '20.08.2026', type: 'Nabycie certyfikatów', instrument: 'Fundusz Obligacji Strategicznych FIZ', amount: '−100 000,00 PLN', status: 'Rozliczone', kind: 'operacja' },
      { date: '10.07.2026', type: 'Sprzedaż obligacji', instrument: 'Victoria Dom, seria A4', amount: '+121 800,00 PLN', inflow: true, status: 'Rozliczone', kind: 'operacja', closes: true },
      { date: '18.06.2026', type: 'Odkupienie jednostek', instrument: 'Skarbiec Konserwatywny (Skarbiec FIO)', amount: '+83 720,00 PLN', inflow: true, status: 'Rozliczone', kind: 'operacja', closes: true },
      { date: '12.05.2026', type: 'Zakup obligacji', instrument: 'Polmax Energia, seria A', amount: '−150 000,00 PLN', status: 'Rozliczone', kind: 'operacja' },
      { date: '02.04.2026', type: 'Zakup obligacji', instrument: 'Victoria Dom, seria B2', amount: '−280 200,00 PLN', status: 'Rozliczone', kind: 'operacja' },
    ],
  },
  /* IKE — wireframe P05 (1135:201). Sumy jak na karcie IKE w Portfelu nr 10:
     obligacje 340 000, FIO 120 000, wolna gotowka 46 237 — razem 506 237 PLN. */
  ike: {
    id: 'ike',
    name: 'IKE',
    type: 'ike',
    kind: 'Rachunek emerytalny',
    number: '00-00-007431',
    amount: '506 237',
    decimals: ',00 PLN',
    limit: {
      title: 'Limit wpłat w 2026',
      sub: 'Roczny limit dla IKE. Po przekroczeniu dalsze wpłaty nie są możliwe.',
      value: '30 000,00 PLN z 40 000,00 PLN',
      left: 'pozostało 10 000,00 PLN',
      progress: 0.75,
    },
    cash: [
      {
        label: 'Wolna gotówka',
        amount: '46 237',
        decimals: ',00 PLN',
        currencies: [
          { cur: 'PLN', amount: '46 237,00' },
          { cur: 'EUR', amount: '—' },
          { cur: 'USD', amount: '—' },
        ],
        note: 'Dostępne na zlecenia GPW · 46 237,00 PLN',
      },
    ],
    groups: [
      {
        asset: 'corp',
        name: 'Obligacje korporacyjne',
        total: '340 000,00 PLN',
        positions: [
          { name: 'VEHIS', sub: '2 serie · K, M', value: '90 000,00 PLN', link: { kind: 'issuer', id: 'VEHIS' } },
          { name: 'Nordvik Development', sub: '1 seria · B', value: '80 000,00 PLN' },
          { name: 'Victoria Dom', sub: '1 seria · B2', value: '60 000,00 PLN', link: { kind: 'series', id: 'vid0928' } },
          { name: 'Dekpol', sub: '2 serie · C, D', value: '50 000,00 PLN' },
          { name: 'PragmaGO', sub: '1 seria · E2', value: '40 000,00 PLN' },
          { name: 'Polmax Energia', sub: '1 seria · A', value: '20 000,00 PLN' },
        ],
      },
      {
        asset: 'fio',
        name: 'Fundusze Inwestycyjne Otwarte',
        total: '120 000,00 PLN',
        positions: [
          { name: 'Skarbiec Value (Skarbiec FIO)', sub: '466,7 × 150,00 PLN', value: '70 000,00 PLN' },
          { name: 'Generali Obligacji Uniwersalny (Esaliens Parasol FIO)', sub: '500 × 100,00 PLN', value: '50 000,00 PLN' },
        ],
      },
    ],
    transactions: [
      { date: '13.11.2026', type: 'Wpłata na IKE', instrument: 'z rachunku mBank', amount: '+10 000,00 PLN', inflow: true, status: 'Rozliczone', kind: 'przeplyw' },
      { date: '30.10.2026', type: 'Wypłata odsetek', instrument: 'VEHIS, seria K', amount: '+1 840,00 PLN', inflow: true, status: 'Rozliczone', kind: 'przeplyw' },
      { date: '30.09.2026', type: 'Wypłata odsetek', instrument: 'Nordvik Development, seria B', amount: '+2 710,00 PLN', inflow: true, status: 'Rozliczone', kind: 'przeplyw' },
      { date: '15.09.2026', type: 'Zakup obligacji', instrument: 'PragmaGO, seria E2', amount: '−40 000,00 PLN', status: 'Rozliczone', kind: 'operacja' },
      { date: '01.07.2026', type: 'Nabycie jednostek', instrument: 'Skarbiec Value (Skarbiec FIO)', amount: '−30 000,00 PLN', status: 'Rozliczone', kind: 'operacja' },
      { date: '12.05.2026', type: 'Zapis na obligacje', instrument: 'Dekpol, seria D', amount: '−25 000,00 PLN', status: 'Rozliczone', kind: 'operacja' },
      { date: '10.04.2026', type: 'Nabycie jednostek', instrument: 'Generali Obligacji Uniwersalny (Esaliens Parasol FIO)', amount: '−50 000,00 PLN', status: 'Rozliczone', kind: 'operacja' },
      { date: '31.03.2026', type: 'Zakończenie inwestycji', instrument: 'VEHIS, seria E', amount: '+4 200,00 PLN', inflow: true, status: 'Zakończona', kind: 'operacja', closes: true },
      { date: '20.01.2026', type: 'Wpłata na IKE', instrument: 'z rachunku mBank', amount: '+20 000,00 PLN', inflow: true, status: 'Rozliczone', kind: 'przeplyw' },
    ],
  },
  /* IKZE po otwarciu — wireframe P06b (1137:654): pierwsza wplata 10 000 PLN
     poszla na zapis, obligacje dojda do aktywow po rozliczeniu. */
  ikze: {
    id: 'ikze',
    name: 'IKZE',
    type: 'ikze',
    kind: 'Rachunek emerytalny',
    number: '00-00-007433',
    amount: '10 000',
    decimals: ',00 PLN',
    limit: {
      title: 'Limit wpłat w 2026',
      sub: 'Roczny limit dla IKZE. Wpłaty odliczysz od podstawy opodatkowania w rocznym PIT.',
      value: '10 000,00 PLN z 12 200,00 PLN',
      left: 'pozostało 2 200,00 PLN',
      progress: 10000 / 12200,
    },
    opened: {
      title: 'Rachunek otwarty 17.11.2026',
      text: 'Pierwsze zlecenia rozliczyliśmy 19.11.2026 — obligacje VEHIS i PragmaGO są już w aktywach. Do limitu na ten rok zostało Ci 2 200,00 PLN.',
    },
    cash: [
      {
        label: 'Wolna gotówka',
        amount: '0',
        decimals: ',00 PLN',
        currencies: [
          { cur: 'PLN', amount: '0,00' },
          { cur: 'EUR', amount: '—' },
          { cur: 'USD', amount: '—' },
        ],
        note: 'Limit wpłat 2026 · pozostało 2 200,00 PLN',
      },
    ],
    groups: [
      {
        asset: 'corp',
        name: 'Obligacje korporacyjne',
        total: '10 000,00 PLN',
        positions: [
          { name: 'VEHIS', sub: '1 seria · K · 6 szt.', value: '6 000,00 PLN', link: { kind: 'issuer', id: 'VEHIS' } },
          { name: 'PragmaGO', sub: '1 seria · E2 · 4 szt.', value: '4 000,00 PLN' },
        ],
      },
    ],
    transactions: [
      { date: '17.11.2026', type: 'Zakup obligacji', instrument: 'PragmaGO, seria E2', amount: '−4 000,00 PLN', status: 'Rozliczone', kind: 'operacja' },
      { date: '17.11.2026', type: 'Zakup obligacji', instrument: 'VEHIS, seria K', amount: '−6 000,00 PLN', status: 'Rozliczone', kind: 'operacja' },
      { date: '17.11.2026', type: 'Wpłata na IKZE', instrument: 'z rachunku mBank', amount: '+10 000,00 PLN', inflow: true, status: 'Rozliczone', kind: 'przeplyw' },
    ],
  },
  /* OKI — wireframe'y P04 (1134:197 transfer wlaczony, 1121:2362 wylaczony).
     Wartosc jak na karcie OKI w Portfelu: obligacje 729 120 + wolna gotowka
     114 608 = 843 728 PLN; srodki w drodze (25 000) jeszcze poza wartoscia. */
  oki: {
    id: 'oki',
    name: 'OKI',
    type: 'oki',
    kind: 'Osobiste konto inwestycyjne',
    number: '00-00-009120',
    amount: '843 728',
    decimals: ',00 PLN',
    transfer: {
      on: true,
      facts: [
        { label: 'Próg nadwyżki', value: '100 000,00 PLN' },
        { label: 'Częstotliwość', value: 'co tydzień' },
        { label: 'Dzień wykonania', value: 'piątek' },
        { label: 'Rachunek docelowy', value: 'Główny · 00-00-006858' },
      ],
      last: '13.11.2026',
    },
    cash: [
      {
        label: 'Wolna gotówka',
        amount: '114 608',
        decimals: ',00 PLN',
        currencies: [
          { cur: 'PLN', amount: '114 608,00' },
          { cur: 'EUR', amount: '—' },
          { cur: 'USD', amount: '—' },
        ],
        note: 'Dostępne na zlecenia GPW · 114 608,00 PLN',
      },
      {
        label: 'Środki w drodze',
        amount: '25 000',
        decimals: ',00 PLN',
        currencies: [
          { cur: 'PLN', amount: '25 000,00' },
          { cur: 'EUR', amount: '—' },
          { cur: 'USD', amount: '—' },
        ],
        note: 'Sprzedaż obligacji VEHIS, seria M · należność GPW, wpłynie 19.11.2026 (D+2)',
      },
    ],
    groups: [
      {
        asset: 'corp',
        name: 'Obligacje korporacyjne',
        total: '729 120,00 PLN',
        positions: [
          { name: 'VEHIS', sub: '2 serie · K, M', value: '400 000,00 PLN', link: { kind: 'issuer', id: 'VEHIS' } },
          { name: 'PragmaGO', sub: '1 seria · E2', value: '329 120,00 PLN' },
        ],
      },
    ],
    transactions: [
      { date: '30.09.2026', type: 'Wypłata odsetek', instrument: 'PragmaGO, seria E2', amount: '+2 710,00 PLN', inflow: true, status: 'Rozliczone', kind: 'przeplyw' },
      { date: '01.07.2026', type: 'Nabycie jednostek', instrument: 'Skarbiec Value (Skarbiec FIO)', amount: '−30 000,00 PLN', status: 'Rozliczone', kind: 'operacja' },
      { date: '31.03.2026', type: 'Zakończenie inwestycji', instrument: 'VEHIS, seria E', amount: '+4 200,00 PLN', inflow: true, status: 'Zakończona', kind: 'operacja', closes: true },
    ],
  },
};

export const V10_TX_TABS = ['Wszystkie', 'Operacje', 'Przepływy', 'Zamknięte pozycje'] as const;

/* IKZE w prototypie: Dawid go nie ma (wireframe P06), po „Otwórz rachunek IKZE”
   ekran przechodzi w stan po otwarciu (P06b). Stan trzymany do przeladowania
   strony, zeby Portfel tez pokazal nowy rachunek. */
let ikzeOtwarte = false;
export const ikze = {
  otwarte: () => ikzeOtwarte,
  otworz: () => {
    ikzeOtwarte = true;
  },
};
