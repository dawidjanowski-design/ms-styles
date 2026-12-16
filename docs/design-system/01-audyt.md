# Design system — audyt wzorców (krok 1)

**Zakres:** stylistyka nr 13, ekrany **Portfel** (Aktywa, Rachunki) i **Obligacje korporacyjne** (z Pełną tabelą).
Te ekrany są wzorcem i **nie mogą się zmienić**: tokeny i komponenty mają je odtworzyć 1:1.

**Metoda:** przeszedłem ekrany w przeglądarce (Playwright, 1440 px, klient Dawid) i zebrałem wyliczone style
każdego widocznego elementu (≈3 100 elementów). Do tego dochodzi przegląd `tokens.css`, `app.css` i komponentów.
Skrypt: `scripts/ds/audyt-crawl.py`. Surowe dane: `audyt-raw.json`. Screeny referencyjne do testów regresji: `ref/`.

**Jak czytać:**
- Każda niespójność ma numer **[D1…]** i propozycję. Decyzje podejmujemy później.
- Domyślnie proponuję tokeny, które **zachowują obecny wygląd**, czyli alias dla każdej istniejącej wartości.
- Ujednolicenie wartości zaznaczam jako „zmiana wizualna” i wymaga ono Twojej zgody.

---

## 1. Kolory

### 1.1 Tekst — 9 odcieni

| Wartość | Zmienna dziś | Gdzie | Użyć |
|---|---|---|---|
| `#343434` | `--ink` | treść, komórki tabel, kwoty | 724 |
| `#98918b` | `--muted` | etykiety, podpisy, nagłówki tabel | 578 |
| `#171934` | `--value-strong`, `--pill-active-color` | kwoty w legendzie i wierszach serii, aktywny pill/nav | 58 |
| `#4a4a4d` | `--legend-name` | nazwy w legendzie, okruszki | 40 |
| `#4c4c4c` | `--section-title-color` | tytuły sekcji | 21 |
| `#888888` | `--nav-idle` | nieaktywna nawigacja | 10 |
| `#555555` | `--nav-hover` | hover nawigacji | 5 |
| `#9c9c9c` | `--chev` | strzałki w wierszach | 2 |
| `#c0392b` | — (hex w CSS) | „Dywersyfikacja: niska”, wartości ujemne | 4 |

- **[D1]** `#4a4a4d` i `#4c4c4c` to w praktyce ten sam kolor. Do tego `#171934` jest granatowy, a reszta neutralna.
  - **Propozycja:** semantyka `text.primary` (#343434), `text.strong` (#171934), `text.secondary` (#4a4a4d, alias dla tytułów sekcji), `text.muted` (#98918b).
  - **Zmiana wizualna (opcjonalnie):** #4c4c4c → #4a4a4d.
- **[D2]** Nawigacja ma własne 2 szarości (#888, #555), które nigdzie indziej nie występują. Do tego `--chev` #9c9c9c.
  - **Propozycja:** tokeny komponentowe `nav.idle`, `nav.hover`, `icon.chevron`. Bez zmian w wyglądzie.
- **[D3]** Czerwony `#c0392b` jest wpisany na sztywno w CSS, a nie w tokenach. W nowych ekranach spoza wzorca (AM, Oferta) pojawiły się kolejne czerwienie: `#b42318`, `#e5484d` (kropka powiadomień).
  - **Propozycja:** `tone.negative` = #c0392b, `tone.negative-bg` = #fbe7e5. Kropka powiadomień jako osobny `notify`.
  - Nowe ekrany później przepinamy na token. Wzorców to nie dotyczy.

### 1.2 Tła i powierzchnie

| Wartość | Zmienna | Gdzie |
|---|---|---|
| `#ffffff` | `--card-bg` | karty, przyciski, selecty |
| `#f7f7f7` | `--screen-bg` | tło ekranu, kafelki metryk, ikony operacji |
| `#ececec` | `--pill-track-bg` | tor przełącznika Pills |
| `#efeff1` | — (hex) | `corpCard` (tło tabeli serii) |
| `#ffffff / 70%` | — | aktywny segment Pills |
| `#f0f0f2` | — | aktywna pozycja nawigacji |

- **[D4]** 4 jasne szarości tła (`#f7f7f7`, `#ececec`, `#efeff1`, `#f0f0f2`), w tym dwie bez tokenu.
  - **Propozycja:** `surface.page` #f7f7f7, `surface.card` #fff, `surface.sunken` #efeff1, `control.track` #ececec, `control.active` #f0f0f2.

### 1.3 Linie i obramowania — 7 wartości

| Wartość | Zmienna | Gdzie |
|---|---|---|
| `#f3f3f3` | `--divider` | linie między wierszami, separatory, stopki kart |
| `#f0f0f0` | `--screen-border` | obrys ekranu |
| `#e2e2e2` | `--rule` | ramka „Gotówki” w legendzie |
| `#e2e2e5` | — (w cieniu inset) | obrys `corpCard`, `corpShell` |
| `#dcdcdc` | `--chip-border-hover` | przerywany obrys kafelka „Dodaj rachunek” |
| `#e7e7e7` | `--progress-track` | tor paska limitu |

- **[D5]** `#f3f3f3` i `#f0f0f0` oraz `#e2e2e2` i `#e2e2e5` to pary praktycznie identyczne.
  - **Propozycja:** `border.subtle` (#f3f3f3), `border.default` (#e2e2e2), `border.dashed` (#dcdcdc), z aliasami dla pozostałych.
  - **Zmiana wizualna (opcjonalnie):** scalenie par.

### 1.4 Statusy

| Ton | Tekst | Tło | Uwagi |
|---|---|---|---|
| pozytywny | `#046816` | `#e0eae1` | `--c-corp` / `--c-corp-bg` — nazwa związana z klasą aktywów |
| ostrzeżenie | `#8a6400` | `#f6eccc` | `--c-partial` |
| negatywny | `#c0392b` | `#fbe7e5` | brak tokenu |
| neutralny | `#98918b` | `#f7f7f7` | |

- **[D6]** Pozytywny status korzysta z tokenu klasy aktywów `--c-corp`. Jeśli kolor obligacji się zmieni, zmieni się też „Rozliczone”.
  - **Propozycja:** osobne `tone.positive / warning / negative / neutral` (tekst + tło), na razie o tych samych wartościach.

### 1.5 Kolory danych (klasy aktywów, wykresy)

| Klasa | Kolor | Źródło |
|---|---|---|
| Obligacje korporacyjne | `#046816` | `tokens.css` **i** `portfolio.ts` / `currencies.ts` |
| FIO / FIZ / skarbowe / odsetki | `#e4b212` | j.w. |
| … | `#11aebd`, `#9ec421`, `#b044ef`, `#0a21c8`, `#0a0ac8` | j.w. |
| pasek sparkline | `#cfe2d3` | `--c-corp-soft` |

- **[D7]** Kolory klas aktywów są zdefiniowane podwójnie: w CSS i w danych TS (META). Do tego `#0a21c8` i `#0a0ac8` to prawie ten sam niebieski.
  - **Propozycja:** jedna paleta `data.*` w tokenach, a TS czyta nazwy tokenów zamiast hexów.
  - **Zmiana wizualna (opcjonalnie):** #0a0ac8 → #0a21c8.
- **[D8]** Nowe ekrany (AM, Oferta, wykresy strategii) używają fioletu `#5b3fd6`, którego nie ma we wzorcach.
  - **Do decyzji:** dopisać go do palety danych czy przepiąć te wykresy na istniejące kolory?

---

## 2. Typografia

Font: **Inter**. Wagi: tylko **400** i **500**.

| Rozmiar / waga | Interlinia | Rola | Użyć |
|---|---|---|---|
| 30 / 500 | 36 | duża kwota (wartość portfela) | 42 |
| 24 / 500 | 28,8 | kwoty w kartach, widgety | 161 |
| 22 / 500 | 28 | kurs w „Wyniku” | 3 |
| 21,6 / 500 | 25,9 / 36 | cyfry animowanej kwoty (Roll) | 36 |
| 20 / 500 | 26–28 | kwota wiodąca, tytuł Pełnej tabeli, przełącznik klasy | 7 |
| 18 / 500 | 21,6 / 26 | wartości statystyk | 164 |
| 18 / 400 | 34 | tytuł strony („Portfel”) | 3 |
| 16 / 500 | 22–24 | tytuły sekcji, wartości metryk | 39 |
| 15 / 500 | 22 | nazwa rachunku, etykieta w „Wyniku” | 11 |
| 14 / 500 | normal | nazwa serii, mozaika | 71 |
| 14 / 400 | 22 | listy dt/dd | 26 |
| 13 / 500 | normal / 13 | przyciski, nagłówki, nazwy w legendzie | 286 |
| 13 / 400 | normal / 18 / 19 / 20 | treść, komórki tabel, etykiety | 623 |

- **[D9]** Rozmiarów jest 12, w tym ułamkowy 21,6 px (Roll skaluje 18 px × 1,2).
  - **Propozycja:** skala tokenów `font.13 / 14 / 15 / 16 / 18 / 20 / 22 / 24 / 30` oraz 21,6 jako wewnętrzna wartość komponentu Roll.
  - Ewentualne scalenie, np. 15 → 14 albo 22 → 24, to zmiana wizualna.
- **[D10]** Interlinia 13 px ma 5 wartości (normal, 13, 18, 19, 20). Legenda ma 19, wiersze rachunków 20, metryki 18.
  - **Propozycja:** zostawiamy w komponentach. Token `leading.tight` (1) dla kontrolek, `leading.body` (20 px) dla treści.
- **[D11]** Letter-spacing ma 8 wartości (−0,13 … −0,36 px, +0,52 px dla numerów rachunków). Wynikają z `em` przy różnych rozmiarach: −0,01 em i −0,02 em.
  - **Propozycja:** 2 tokeny w `em` (`tracking.tight` −0,01 em, `tracking.tighter` −0,02 em) plus `tracking.numbers` dla numerów rachunków.
- **[D12]** Są dwa stosy fontów: `Inter, -apple-system, 'Segoe UI'` (body) oraz `Inter, system-ui` (przyciski, selecty).
  - **Propozycja:** jeden `font.sans`. Wygląd się nie zmienia, póki Inter się ładuje.
- Liczby: `font-variant-numeric: tabular-nums` w kwotach i tabelach. Grosze w kwotach są mniejsze i szare (Amount).

---

## 3. Odstępy, promienie, cienie, ruch

### 3.1 Odstępy

- **Gap:** 2, 4, 6, 8, 10, 12, 16, 20, 24, 28, 40 oraz 3,43 (Pills).
- **Padding:**
  - **Karty:** 20 (karty aktywów, gotówki, widgety), 28/32 (wynik), 24 (panel).
  - **Wiersze tabel:** 14/20 (seria, zamknięte), 12/20 (operacje, Pełna tabela), 16/20/10/20 (pierwszy wiersz).
  - **Ekran:** 40/28/120/28.

- **[D13]** Skala jest prawie co 4, z wyjątkami 2, 6, 10 i ułamkami w Pills (1,714 / 3,43 / 13,714 px).
  - **Propozycja:** tokeny `space.0.5 (2) / 1 (4) / 1.5 (6) / 2 (8) / 2.5 (10) / 3 (12) / 4 (16) / 5 (20) / 6 (24) / 7 (28) / 8 (32) / 10 (40)`. Ułamki w Pills zostają jako wartości komponentu.
- **[D14]** Wiersz tabeli występuje w 3 wysokościach (padding 14/20, 12/20 i pierwszy wiersz 16/10).
  - **Propozycja:** komponent `TableRow` z gęstością `comfortable` (14) i `compact` (12). Wygląd bez zmian.

### 3.2 Promienie

`999` (pigułki, przyciski) · `16` (karty, ekran) · `12` (kafelek mozaiki) · `10` (nawigacja, kafelek statystyki) · `8` (wiersz rachunku) · `4` (paski, kropki) · `2` (segmenty wykresu).

- **[D15]** 10 i 12 są blisko siebie.
  - **Propozycja:** `radius.full / xl 16 / lg 12 / md 10 / sm 8 / xs 4 / 2xs 2`. Bez zmian.

### 3.3 Cienie

| Token (propozycja) | Wartość | Gdzie |
|---|---|---|
| `shadow.control` | 4 warstwy (0 2 4 /4%, 0 1 2 /6%, ring 1 /3%, inset biały) | przyciski, selecty |
| `shadow.card` | jak wyżej + `0 6 3 rgba(31,33,41,.01)` | karty |
| `shadow.track` | inset biały 10% + inset ring 8% | tor Pills |
| `shadow.primary` | 6 warstw, grafit | główny przycisk |
| `ring.subtle` | inset `#e2e2e5` 1 px | corpCard, corpShell |

- **[D16]** `shadow.card` różni się od `shadow.control` jedną warstwą o kryciu 1%, czyli niewidocznie.
  - **Propozycja:** zostawić oba tokeny (bez zmian). Ewentualne scalenie to zmiana wizualna na poziomie 1%.

### 3.4 Ruch

- **Easing:** `cubic-bezier(0.22, 0.61, 0.36, 1)` prawie wszędzie oraz `ease` w paskach wykresu przepływów i części przycisków.
- **Czasy:** 0,12 / 0,14 / 0,16 / 0,18 / 0,2 / 0,26 s.

- **[D17]** **Propozycja:** `ease.out` = (0.22, 0.61, 0.36, 1) oraz `duration.fast` 0,14 / `base` 0,18 / `slow` 0,26.
  - Wartości 0,12, 0,16 i 0,2 zostają jako aliasy, więc nic się nie zmienia.
  - Ujednolicenie do 3 czasów: zmiana praktycznie niewidoczna, ale formalnie zmiana.

### 3.5 Kontrolki — wysokości

- Pills 36 (segment 33), nawigacja 36/38, select 36, filtr rachunków 36.
- **Przycisk 33 lub 36**, w zależności od miejsca: `--control-h` domyślnie 42, a nadpisany w kontekstach.

- **[D18]** Przycisk ma 3 wysokości w kodzie (33, 36 i domyślne 42).
  - **Propozycja:** `Button size="sm" (33) | "md" (36) | "lg" (42)`. Bez zmian.

---

## 4. Komponenty — inwentarz

Nazwa w DS → skąd dziś. **W** = występuje na ekranach wzorcowych.

### 4.1 Podstawy

| Komponent DS | Dziś | Warianty / stany | W |
|---|---|---|---|
| `Amount` | `ui.tsx` Amount + Roll | rozmiar, grosze mniejsze, animacja cyfr (Roll), waluta | ✓ |
| `Button` | klasa `.btn` | primary (grafit), secondary (biały), sm/md/lg, ikona, disabled | ✓ |
| `Pills` (segmented) | `ui.tsx` Pills | 2–7 opcji, aktywny, tor | ✓ |
| `Select` / `Dropdown` | `DropdownV10`, `Select` w CorpBondsV10, `AccountFilterV10` | lista, checkboxy (rachunki), szukajka | ✓ |
| `Badge` | `opStatus`, `divLevel`, `amPill` | pozytywny, ostrzeżenie, negatywny, neutralny, z kropką | ✓ |
| `Trend` | `TrendValue` | +/−, strzałka, kolor | ✓ |
| `Dot` / `Swatch` | `legendRow__dot`, `acctV10__mark` | kolor klasy, rozmiar | ✓ |
| `Icon` | `icons/Feather.tsx` | rozmiar, kolor | ✓ |
| `KeyValue` | `ui.tsx` KeyValue | poziomo/pionowo | ✓ |
| `Divider` | `.divider` | poziomy, pionowy (`ft__sep`) | ✓ |
| `Breadcrumbs` | `.crumbs` | | ✓ |
| `Checkbox` / `Radio` | lokalnie w dropdownach i oknach | | częściowo |
| `AmountInput` | `cfInput` (CashFlow) | błąd, waluta | ✗ |

### 4.2 Kontenery i układ

| Komponent DS | Dziś | W |
|---|---|---|
| `AppHeader` | `ui.tsx` AppHeader (logo, nav, powiadomienia, użytkownik) | ✓ |
| `Screen` / `Page` | `screenOuter` / `screen` / `content` | ✓ |
| `PageHeader` | `corpHead`, `summary__head` (tytuł, podtytuł, wartość, przełączniki) | ✓ |
| `Section` | `corpSection` (tytuł + akcje nad kartą) — wzorzec „filtry nad sekcją” | ✓ |
| `Card` | `assetCard`, `cashCard`, `acctCard`, `corpCard`, `corpShell`, `panel`, `resultCard` — **[D19] 7 klas na jedną kartę** | ✓ |
| `ScreenBar` (sticky) | `ScreenBarV10` | ✓ |
| `Drawer` | `CashDrawerV10`, `InTransitDrawer`, filtry Oferty | ✓ (Gotówka) |
| `Modal` | `ofModal` (Oferta, AM) | ✗ |
| `Tooltip` | `CashTip`, Tooltip w CorpBondsV10, `amTip` | ✓ |

- **[D19]** Karty mają 7 klas z 3 różnymi stylami:
  - biała z cieniem,
  - `corpCard` szara z obrysem,
  - `corpShell` biała z obrysem.

  **Propozycja:** `Card variant="elevated" | "sunken" | "outlined"` oraz `padding`. Bez zmian.

### 4.3 Dane

| Komponent DS | Dziś | W |
|---|---|---|
| `Table` | `seriesTable`, `opsTable`, `closedTable`, `ft` (Pełna tabela), `otTable` (Oferta) — **[D20] 5 implementacji** | ✓ |
| `TableRow` / `Cell` | wiersz z nazwą i podpisem (2 linie), liczby do prawej, chevron | ✓ |
| `TableToolbar` | szukajka, Filtry, wybór kolumn, Eksport, Pełna tabela | ✓ |
| `TableFooter` | stopka sumy (`strV13__foot`), „Załaduj więcej / Zwiń” | ✓ |
| `FullTable` | `CorpFullTableV10`: sortowanie, wybór i przeciąganie kolumn, grupowanie, eksport | ✓ |
| `Metric` / `StatTile` | `metric`, `resultStat`, `corpWidget`, `metricFoot` | ✓ |
| `LegendRow` | `LegendRow` (kropka, nazwa, udział, kwota) | ✓ |
| `EmptyState` | `EmptyCurrency`, puste kafelki gotówki (0 wyszarzone) | ✓ |

- **[D20]** Tabele mają 5 implementacji (CSS grid vs flex, różne paddingi).
  - **Propozycja:** jeden `Table` (grid, kolumny z definicji, sticky header), a nad nim `FullTable` jako rozszerzenie.
  - Wzorcowe tabele odtwarzamy 1:1 przez warianty gęstości.

### 4.4 Wykresy

| Komponent DS | Dziś | W |
|---|---|---|
| `AllocationBar` | `AllocationChart` (segmenty klas z podpisem) | ✓ |
| `Treemap` | `IssuerMosaicV10` | ✓ |
| `Donut` | `IssuerDonutV10`, `AmListaV10` | częściowo |
| `BarChart` (odsetki/przepływy) | `InterestChart`, `FlowsChart`, `corpSpark` | ✓ |
| `LineChart` / `AreaChart` | `AmChartV10`, `AmFlowV10` | ✗ |
| `ProgressBar` | limit IKE/IKZE, pasek klasy w `assetCard` | ✓ |

- **[D21]** Wykresy mają 3 różne style tooltipów i 2 stylistyki osi (wzorce vs AM).
  - **Propozycja:** wspólny `ChartTooltip` i `Axis` według wzorca Obligacji.

### 4.5 Złożone (domenowe)

| Komponent DS | Dziś | W |
|---|---|---|
| `AccountCard` | `V10AccountCard` (nazwa, numer, kwota, pozycje, limit, stopka) | ✓ |
| `AddTile` | `V10AddTile`, `AssetAddTile` (przerywany obrys) | ✓ |
| `AssetCard` | `AssetCard` (klasa aktywów, kwota, pasek) | ✓ |
| `CashOverview` | kafelki Wolna / Zablokowana / W drodze, puste = 0 wyszarzone | ✓ |
| `ResultSection` | wynik portfela z okresem | ✓ |
| `ClassSwitch` | przełącznik klasy aktywów w tytule | ✓ |
| `OpType` / `OpStatus` | `OpsBitsV10` | ✓ |
| `DateRange` | `DateRangeV10` | ✓ |

---

## 5. Zasady (do spisania jako „Zasady” w Storybooku)

Zebrane z dotychczasowych ustaleń; każda dostanie przykład „tak / nie”.

1. Minimalny rozmiar tekstu: **13 px**.
2. Jeden szary dla treści drugorzędnych: `--muted`.
3. Bez uzasadnień projektowych w interfejsie.
4. Przełączniki i filtry stoją **nad** sekcją (w `Section`), nie w karcie.
5. Na ekranie jest jeden grafitowy przycisk główny.
6. Kwoty: `1 234,56 PLN`, grosze mniejsze, cyfry tabelaryczne, minus jako `−`.
7. Daty: `DD.MM.RRRR`; skróty miesięcy po polsku (`sty, lut…`).
8. Puste stany pokazują 0 wyszarzone zamiast ukrywać kafelek.
9. Kolory w JSX tylko z tokenów; wartości kolorów wyłącznie w CSS.
10. Język interfejsu: polski.

---

## 6. Stan kodu — liczby

- `tokens.css`: ~470 zmiennych, 13 wariantów stylistyki; dla nr 13 aktywna część `data-variant` 10/13.
- `app.css`: 3 940 linii, **160 linii z hexem na sztywno**, 39 reguł zależnych od `data-v11/12` lub `[data-variant='13']`.
- Komponenty wzorców: `Portfolio.tsx` (1 553 l., 18 komponentów), `CorpBondsV10.tsx` (1 267 l., 14), `CorpFullTableV10.tsx` (552 l.).

---

## 7. Następne kroki (po decyzjach)

1. **Tokeny:** `src/ds/tokens.css` z warstwą podstawową, semantyczną i komponentową, z aliasami dla wszystkich obecnych wartości.
2. **Storybook:** Storybook 8 (Vite) w tym repo i strony „Tokeny” oraz „Zasady”.
3. **Komponenty:** wyciąganie do `src/ds/` w kolejności podstawy → kontenery → dane → wykresy → domenowe. Każdy dostaje stories.
4. **Przepięcie wzorców:** Portfel i Obligacje przechodzą na komponenty DS. Po każdym kroku porównanie screenów z `ref/` musi dać różnicę 0 px.
5. **Pozostałe ekrany** (Oferta, AM, IKE/IKZE, Wpłata/Wypłata) przechodzą na DS na końcu. Tu mogą wyjść zmiany wizualne, bo to nie wzorce.

### Decyzje do podjęcia

| # | Temat | Domyślnie (bez zmian wizualnych) |
|---|---|---|
| D1 | odcienie tekstu #4a4a4d / #4c4c4c | aliasy |
| D2 | szarości nawigacji | tokeny komponentowe |
| D3 | czerwony negatywny | token #c0392b |
| D4 | jasne tła | 5 tokenów powierzchni |
| D5 | linie #f3/#f0, #e2/#e2e5 | aliasy |
| D6 | statusy oddzielone od kolorów klas | nowe tokeny tone.* |
| D7 | kolory klas aktywów w TS i CSS; #0a0ac8 | jedno źródło, alias |
| D8 | fiolet AM #5b3fd6 | do decyzji |
| D9 | skala fontów (12 rozmiarów) | zachować |
| D10 | interlinie 13 px | w komponentach |
| D11 | letter-spacing | tokeny w em |
| D12 | dwa stosy fontów | jeden stos |
| D13 | ułamki w Pills | wartości komponentu |
| D14 | gęstość wierszy | warianty komponentu |
| D15 | promienie 10/12 | zachować |
| D16 | cień karta vs kontrolka | 2 tokeny |
| D17 | czasy animacji | aliasy |
| D18 | wysokości przycisków | rozmiary sm/md/lg |
| D19 | 7 klas kart | Card z wariantami |
| D20 | 5 implementacji tabel | jeden Table + gęstości |
| D21 | tooltipy i osie wykresów | według wzorca Obligacji |
