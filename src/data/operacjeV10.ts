/* Historia operacji — jeden zbior operacji ze wszystkich rachunkow i klas.

   Zrodla (bez nowych kwot tam, gdzie dane juz sa):
   - transakcje rachunkow (V10_ACCOUNT_DETAIL[...].transactions),
   - operacje obligacji skarbowych klienta (skarbDane(client).ops),
   - operacje obligacji korporacyjnych (CORP_OPS + CORP_OPS_OLDER) — bez
     tych, ktore juz sa w transakcjach rachunku (ta sama data, instrument, rachunek).
   Ponadto ZALOZENIA SZKICU: wplaty/wyplaty/transfery na rachunku Glownym
   (OPS_GOTOWKA) — w danych rachunkow ich nie ma, a Historia ich potrzebuje.

   Kwoty jako liczby (PLN, znak = kierunek dla klienta). Data jako 'DD.MM.RRRR'
   i klucz sortowania RRRRMMDD. */

import { V10_ACCOUNT_DETAIL } from './accountV10';
import { CORP_OPS, CORP_OPS_OLDER } from './corpV10';
import { skarbDane } from './skarbV10';
import type { ClientId } from './clientsV10';

export type OpKategoria = 'wplata' | 'wyplata' | 'transfer' | 'kupno' | 'sprzedaz' | 'odsetki' | 'wykup' | 'prowizja';

export type Operacja = {
  id: string;
  date: string;
  /** RRRRMMDD — do sortowania i zakresu dat */
  key: number;
  account: string;
  kategoria: OpKategoria;
  /** nazwa operacji tak jak w zrodle */
  type: string;
  instrument: string;
  amount: number;
  cur: 'PLN';
  status: string;
};

/* Kategorie filtra „Typ operacji” — kolejnosc w liscie. */
export const OP_KATEGORIE: { id: OpKategoria; label: string }[] = [
  { id: 'wplata', label: 'Wpłaty' },
  { id: 'wyplata', label: 'Wypłaty' },
  { id: 'transfer', label: 'Transfery' },
  { id: 'kupno', label: 'Kupno' },
  { id: 'sprzedaz', label: 'Sprzedaż' },
  { id: 'odsetki', label: 'Odsetki' },
  { id: 'wykup', label: 'Wykupy' },
  { id: 'prowizja', label: 'Prowizje' },
];

/* Rachunki — kolejnosc i nazwy jak w filtrze rachunkow. */
export const OP_RACHUNKI = Object.values(V10_ACCOUNT_DETAIL).map((a) => ({ id: a.id, name: a.name, number: a.number }));

/** Historia jest dostepna od tej daty (Figma F02). */
export const OP_OD = '02.01.2019';

const KATEGORIA: Record<string, OpKategoria> = {
  'Wpłata na IKE': 'wplata',
  'Wpłata na IKZE': 'wplata',
  'Wpłata': 'wplata',
  'Wypłata': 'wyplata',
  'Transfer wychodzący': 'transfer',
  'Transfer przychodzący': 'transfer',
  'Zakup obligacji': 'kupno',
  'Zapis na obligacje': 'kupno',
  'Zapis na emisję': 'kupno',
  'Nabycie jednostek': 'kupno',
  'Nabycie certyfikatów': 'kupno',
  'Sprzedaż obligacji': 'sprzedaz',
  'Odkupienie jednostek': 'sprzedaz',
  'Zakończenie inwestycji': 'sprzedaz',
  'Wypłata odsetek': 'odsetki',
  'Wykup obligacji': 'wykup',
  'Prowizja': 'prowizja',
};

const kwota = (s: string) => {
  const n = Number(s.replace(/[^\d,]/g, '').replace(',', '.'));
  return /^[−-]/.test(s.trim()) ? -n : n;
};
const klucz = (d: string) => {
  const [dd, mm, rr] = d.split('.');
  return Number(rr + mm + dd);
};
/* 'Maklerski ·6858' → 'glowny' (po koncowce numeru rachunku) */
const rachunekPoEtykiecie = (label: string) =>
  OP_RACHUNKI.find((r) => r.number.endsWith(label.split('·')[1] ?? '#'))?.id ?? 'glowny';

/* ZALOZENIA SZKICU — ruchy gotowki na Glownym. */
const OPS_GOTOWKA: { date: string; type: string; instrument: string; amount: string; account: string }[] = [
  { date: '16.11.2026', type: 'Transfer wychodzący', instrument: 'na rachunek OKI', amount: '−30 000,00 PLN', account: 'glowny' },
  { date: '16.11.2026', type: 'Transfer przychodzący', instrument: 'z rachunku Główny', amount: '+30 000,00 PLN', account: 'oki' },
  { date: '03.11.2026', type: 'Wpłata', instrument: 'przelew z rachunku mBank', amount: '+50 000,00 PLN', account: 'glowny' },
  { date: '06.10.2026', type: 'Wypłata', instrument: 'na rachunek mBank', amount: '−30 000,00 PLN', account: 'glowny' },
  { date: '01.09.2026', type: 'Wpłata', instrument: 'przelew z rachunku mBank', amount: '+2 000,00 PLN', account: 'glowny' },
  { date: '02.03.2026', type: 'Wpłata', instrument: 'przelew z rachunku mBank', amount: '+300 000,00 PLN', account: 'glowny' },
];

export function operacje(client: ClientId): Operacja[] {
  const out: Operacja[] = [];
  const dodaj = (o: Omit<Operacja, 'key' | 'kategoria' | 'cur'>) => {
    const kategoria = KATEGORIA[o.type];
    if (!kategoria) throw new Error(`Nieznany typ operacji: ${o.type}`);
    out.push({ ...o, key: klucz(o.date), kategoria, cur: 'PLN' });
  };

  for (const a of Object.values(V10_ACCOUNT_DETAIL))
    a.transactions.forEach((t, i) =>
      dodaj({ id: `${a.id}-${i}`, date: t.date, account: a.id, type: t.type, instrument: t.instrument, amount: kwota(t.amount), status: t.status }),
    );

  skarbDane(client).ops.forEach((o) =>
    dodaj({ id: `skarb-${o.id}`, date: o.date, account: rachunekPoEtykiecie(o.account), type: o.type, instrument: o.instrument, amount: kwota(o.amount), status: o.status }),
  );

  for (const o of [...CORP_OPS, ...CORP_OPS_OLDER]) {
    const account = rachunekPoEtykiecie(o.account);
    if (out.some((x) => x.date === o.date && x.instrument === o.instrument && x.account === account)) continue;
    dodaj({ id: `corp-${o.id}`, date: o.date, account, type: o.type, instrument: o.instrument, amount: kwota(o.amount), status: o.status });
  }

  OPS_GOTOWKA.forEach((o, i) =>
    dodaj({ id: `cash-${i}`, date: o.date, account: o.account, type: o.type, instrument: o.instrument, amount: kwota(o.amount), status: 'Rozliczone' }),
  );

  return out.sort((a, b) => b.key - a.key || a.id.localeCompare(b.id));
}

export type OpFiltr = { from: number; to: number; accounts: string[]; kategorie: OpKategoria[] };

export const filtruj = (ops: Operacja[], f: OpFiltr) =>
  ops.filter((o) => o.key >= f.from && o.key <= f.to && f.accounts.includes(o.account) && f.kategorie.includes(o.kategoria));

/** Podsumowanie okresu — sumy po kategoriach z tego samego zbioru co lista. */
export function podsumowanieOkresu(ops: Operacja[]) {
  const suma = (k: OpKategoria[]) => ops.filter((o) => k.includes(o.kategoria)).reduce((s, o) => s + o.amount, 0);
  return {
    wplaty: suma(['wplata']),
    wyplaty: suma(['wyplata']),
    odsetkiWykupy: suma(['odsetki', 'wykup']),
    prowizje: suma(['prowizja']),
  };
}
