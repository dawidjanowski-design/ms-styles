/* Tokeny z audytu wzorcow (docs/design-system/01-audyt.md). Nazwy w kolumnie
   „Token” to propozycja docelowa; wartosci czytamy z obecnych zmiennych CSS,
   a tam, gdzie zmiennej nie ma, podajemy wartosc z audytu. */
import type { FontTok, Tok } from './Tokens';

export const TEXT: Tok[] = [
  { name: 'text.primary', v: '--ink', role: 'Treść, komórki tabel, kwoty' },
  { name: 'text.strong', v: '--value-strong', role: 'Kwoty w legendzie i wierszach serii, aktywny pill', note: 'D1 — granatowy, jedyny nieneutralny' },
  { name: 'text.secondary', v: '--legend-name', role: 'Nazwy w legendzie, okruszki' },
  { name: 'text.section', v: '--section-title-color', role: 'Tytuły sekcji', note: 'D1 — praktycznie = text.secondary' },
  { name: 'text.muted', v: '--muted', role: 'Etykiety, podpisy, nagłówki tabel — jedyny szary treści' },
  { name: 'nav.idle', v: '--nav-idle', role: 'Nieaktywna pozycja nawigacji', note: 'D2' },
  { name: 'nav.hover', v: '--nav-hover', role: 'Hover nawigacji', note: 'D2' },
  { name: 'icon.chevron', v: '--chev', role: 'Strzałki w wierszach', note: 'D2' },
];

export const SURFACE: Tok[] = [
  { name: 'surface.page', v: '--screen-bg', role: 'Tło ekranu, kafelki metryk, ikony operacji' },
  { name: 'surface.card', v: '--card-bg', role: 'Karty, przyciski, selecty' },
  { name: 'surface.sunken', value: '#efeff1', role: 'Tło tabeli serii (corpCard)', note: 'D4 — dziś hex w CSS' },
  { name: 'control.track', v: '--pill-track-bg', role: 'Tor przełącznika Pills' },
  { name: 'control.active', value: '#f0f0f2', role: 'Aktywna pozycja nawigacji', note: 'D4 — dziś hex w CSS' },
];

export const BORDER: Tok[] = [
  { name: 'border.subtle', v: '--divider', role: 'Linie między wierszami, stopki kart, separatory' },
  { name: 'border.screen', v: '--screen-border', role: 'Obrys ekranu', note: 'D5 — praktycznie = border.subtle' },
  { name: 'border.default', v: '--rule', role: 'Ramka „Gotówki” w legendzie' },
  { name: 'border.ring', value: '#e2e2e5', role: 'Obrys corpCard / corpShell (cień inset)', note: 'D5 — praktycznie = border.default' },
  { name: 'border.dashed', v: '--chip-border-hover', role: 'Przerywany obrys „Dodaj rachunek”' },
  { name: 'progress.track', v: '--progress-track', role: 'Tor paska limitu' },
];

export const TONE: Tok[] = [
  { name: 'tone.positive', v: '--c-corp', role: 'Wartości dodatnie, „Rozliczone”', note: 'D6 — dziś pożyczony z koloru obligacji' },
  { name: 'tone.positive-bg', v: '--c-corp-bg', role: 'Tło statusu pozytywnego' },
  { name: 'tone.warning', v: '--c-partial', role: '„W rozliczeniu”' },
  { name: 'tone.warning-bg', v: '--c-partial-bg', role: 'Tło statusu ostrzeżenia' },
  { name: 'tone.negative', value: '#c0392b', role: 'Wartości ujemne, „Dywersyfikacja: niska”', note: 'D3 — dziś hex w CSS' },
  { name: 'tone.negative-bg', value: '#fbe7e5', role: 'Tło statusu negatywnego', note: 'D3 — dziś hex w CSS' },
  { name: 'notify', v: '--notif', role: 'Kropka powiadomień' },
];

export const DATA: Tok[] = [
  { name: 'data.corp', v: '--c-corp', role: 'Obligacje korporacyjne' },
  { name: 'data.skarb', v: '--c-skarb', role: 'Obligacje skarbowe' },
  { name: 'data.fiz', v: '--c-fiz', role: 'Fundusze zamknięte' },
  { name: 'data.fio', v: '--c-fio', role: 'Fundusze otwarte' },
  { name: 'data.am', v: '--c-am', role: 'Asset Management' },
  { name: 'data.cash', v: '--c-cash', role: 'Gotówka' },
  { name: 'data.corp-soft', v: '--c-corp-soft', role: 'Słupki sparkline odsetek' },
];

export const TYPE: FontTok[] = [
  { name: 'font.30', size: 30, weight: 500, lh: '36px', tracking: '-0.01em', role: 'Duża kwota — wartość portfela', sample: '4 218 640' },
  { name: 'font.24', size: 24, weight: 500, lh: '28.8px', tracking: '-0.01em', role: 'Kwoty w kartach, widgety', sample: '1 792 922' },
  { name: 'font.22', size: 22, weight: 500, lh: '28px', tracking: '-0.01em', role: 'Kurs w „Wyniku”', sample: '+7,53%' },
  { name: 'font.20', size: 20, weight: 500, lh: '26px', tracking: '-0.01em', role: 'Kwota wiodąca, tytuł Pełnej tabeli', sample: 'Pełna tabela' },
  { name: 'font.18', size: 18, weight: 500, lh: '26px', tracking: '-0.01em', role: 'Wartości statystyk', sample: '48 220,00 PLN' },
  { name: 'font.18-title', size: 18, weight: 400, lh: '34px', tracking: '-0.02em', role: 'Tytuł strony', sample: 'Portfel' },
  { name: 'font.16', size: 16, weight: 500, lh: '24px', role: 'Tytuły sekcji, wartości metryk', sample: 'Struktura portfela' },
  { name: 'font.15', size: 15, weight: 500, lh: '22px', role: 'Nazwa rachunku', sample: 'Rachunek Główny' },
  { name: 'font.14', size: 14, weight: 500, lh: '20px', role: 'Nazwa serii, mozaika', sample: 'VEHIS · Seria M' },
  { name: 'font.14-body', size: 14, weight: 400, lh: '22px', role: 'Listy dt / dd', sample: 'Data wykupu 28.11.2028' },
  { name: 'font.13-strong', size: 13, weight: 500, lh: '1', tracking: '-0.01em', role: 'Przyciski, nagłówki, nazwy w legendzie', sample: 'Pełna tabela' },
  { name: 'font.13', size: 13, weight: 400, lh: '20px', role: 'Treść, komórki tabel, etykiety — minimum', sample: 'VHI1128 · 400 szt. · PLN' },
];

export const SPACE: Tok[] = [
  { name: 'space.0.5', value: '2px', role: 'Nazwa ↔ podpis w wierszu' },
  { name: 'space.1', value: '4px', role: 'Ikona ↔ tekst, małe stosy' },
  { name: 'space.1.5', value: '6px', role: 'Okruszki, trend, status' },
  { name: 'space.2', value: '8px', role: 'Przyciski w grupie, tytuł karty' },
  { name: 'space.2.5', value: '10px', role: 'Nagłówek karty, KeyValue' },
  { name: 'space.3', value: '12px', role: 'Legenda, sekcja, wiersze rachunku' },
  { name: 'space.4', value: '16px', role: 'Kolumny wierszy tabel, nagłówek sekcji' },
  { name: 'space.5', value: '20px', role: 'Padding kart, poziomy padding wierszy' },
  { name: 'space.6', value: '24px', role: 'Odstęp kart w siatce, nagłówek ekranu' },
  { name: 'space.7', value: '28px', role: 'Grupy rachunków, boczny padding ekranu' },
  { name: 'space.8', value: '32px', role: 'Padding karty „Wynik”' },
  { name: 'space.10', value: '40px', role: 'Sekcje ekranu, padding nagłówka aplikacji' },
];

export const RADIUS: Tok[] = [
  { name: 'radius.full', value: '999px', role: 'Pigułki, przyciski, selecty, statusy' },
  { name: 'radius.xl', value: '16px', role: 'Karty, ekran' },
  { name: 'radius.lg', value: '12px', role: 'Kafelek mozaiki', note: 'D15' },
  { name: 'radius.md', value: '10px', role: 'Nawigacja, kafelek statystyki', note: 'D15' },
  { name: 'radius.sm', value: '8px', role: 'Wiersz rachunku' },
  { name: 'radius.xs', value: '4px', role: 'Paski, kropki legendy' },
  { name: 'radius.2xs', value: '2px', role: 'Segmenty wykresu alokacji' },
];

export const SHADOW: Tok[] = [
  { name: 'shadow.control', v: '--shadow-pill', role: 'Przyciski, selecty' },
  { name: 'shadow.card', v: '--shadow-card', role: 'Karty', note: 'D16 — różni się od control jedną warstwą 1%' },
  { name: 'ring.subtle', value: 'inset 0 0 0 1px #e2e2e5', role: 'corpCard / corpShell' },
];

export const MOTION: Tok[] = [
  { name: 'ease.out', value: 'cubic-bezier(0.22, 0.61, 0.36, 1)', role: 'Wszystkie przejścia interfejsu' },
  { name: 'duration.fast', value: '0.14s', role: 'Ikony, nawigacja, okruszki' },
  { name: 'duration.base', value: '0.18s', role: 'Przyciski, legenda, mozaika, segmenty' },
  { name: 'duration.slow', value: '0.26s', role: 'Nagłówek aplikacji' },
  { name: 'duration.12 / 16 / 20', value: '0.12s · 0.16s · 0.2s', role: 'Aliasy — paski przepływów, kafelki, karty', note: 'D17' },
];
