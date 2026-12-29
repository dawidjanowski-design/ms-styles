---
name: "strefa-klienta-design-system"
description: "Projektowanie i kodowanie ekranów Strefy Klienta Michael Ström (stylistyka nr 13, repo ms-styles) zgodnie z design systemem i Storybookiem: zasady, tokeny, komponenty, wzorce sekcji i kontrola regresji."
---

# Strefa Klienta — design system nr 13

Używaj przy każdej zmianie ekranu, komponentu albo story w repo `dawidjanowski-design/ms-styles` (React 18 + Vite + TS). Źródło prawdy: Storybook w tym samym repo (`stories/`) oraz **ekrany wzorcowe: Portfel i Obligacje korporacyjne** w stylistyce nr 13.

## Twarde zasady (nie łamać)

1. **Wzorców nie zmieniamy.** Portfel (Aktywa, Rachunki) i Obligacje korporacyjne (z Pełną tabelą) muszą mieć 0 px różnicy po każdej zmianie. Gdy coś na innym ekranie odbiega od wzorca — dopasowujemy ekran do wzorca, nie odwrotnie.
2. **Niespójności wypisujemy, nie ujednolicamy po cichu.** Lista z propozycją; decyzję podejmuje użytkownik.
3. **Tekst ≥ 13 px.** Font Inter, wagi tylko **400 i 500**.
4. **Jeden szary** dla treści drugorzędnych: `--muted`.
5. **Bez hexów w JSX.** Kolory tylko z tokenów; hex wolno tylko w CSS.
6. **Przełączniki i filtry nad sekcją** (w nagłówku sekcji, po prawej), nigdy w karcie. **Nigdy dwa przełączniki (pills) obok siebie** — drugi wybór jako dropdown.
7. **Jeden grafitowy przycisk główny na ekranie** (`btn btn--primary`). W stopkach modali i potwierdzeń główny zawsze po prawej.
8. **Bez uzasadnień projektowych w UI.** Tekst pomocniczy tłumaczy liczby, nie decyzje.
9. **Nie wymyślamy danych ani wzorów.** Wartości w story i ekranach biorą się z `src/data/*` lub są liczone tymi samymi funkcjami co na ekranie (`corpMath`).
10. **Język polski** z odmianą liczebników. Kwoty `1 234 567,89 PLN` (`tabular-nums`, minus `−`), daty `DD.MM.RRRR`.
11. **Pusty kafelek zostaje na miejscu** z zerem, przygaszony — układ nie skacze.

## Typografia (skala)

| Rozmiar / waga | Rola |
|---|---|
| 30 / 500 | duża kwota (wartość portfela) |
| 24 / 500 | kwoty w kartach, widgety |
| 22 / 500 | kurs w „Wyniku” |
| 20 / 500 | kwota wiodąca, tytuł Pełnej tabeli, tytuł pustego stanu |
| 18 / 500 | wartości statystyk; 18 / 400 tytuł strony (−0,02 em) |
| 16 / 500 | tytuły sekcji (`sectionTitle`), wartości metryk |
| 15 / 500 | nazwa rachunku |
| 14 / 500 · 14 / 400 | nazwa serii · listy dt/dd |
| 13 / 500 · 13 / 400 | przyciski, nagłówki, legenda · treść, komórki, etykiety |

Tracking: −0,01 em kwoty i przyciski, −0,02 em tytuł strony i legenda, +0,04 em numery rachunków. 21,6 px w pomiarach to wewnętrzna wysokość cyfr `Amount` — nie token. Rozmiar spoza skali = błąd do zgłoszenia.

## Tokeny (CSS)

- Tekst: `--ink`, `--muted`, `--value-strong`, `--legend-name`, `--chev` (strzałki w wierszach).
- Powierzchnie: `--screen-bg`, `--card-bg`, `--shell-bg`, `--divider`, `--shell-line`, `--row-hover`.
- Stany: `--c-partial` / `--c-partial-bg` (bursztyn), pozytywny `--c-corp`.
- Klasy aktywów: `--c-corp`, `--c-skarb`, `--c-fiz`, `--c-fio`, `--c-am`, `--c-cash`.
- Cienie: `--shadow-pill` (kontrolki), `--shadow-card` (karty). Promienie: 999 px kontrolki, 16 px karty, 20 px modal.
- Ruch: `var(--ease)` = cubic-bezier(0.22, 0.61, 0.36, 1); 0,14 / 0,18 / 0,26 s.
- Odstępy: skala 2·4·6·8·10·12·16·20·24·28·32·40 px. Menu dropdownów zawsze **8 px** pod przyciskiem.

## Komponenty (`src/components`) — używaj zamiast ręcznego markupu

| Komponent | Plik | Uwagi |
|---|---|---|
| `Breadcrumbs({items})` | Breadcrumbs.tsx | ostatni poziom bez linku |
| `Modal({title, sub, hint, foot, size, onClose})` | Modal.tsx | md 640 px dokumenty, sm 600 px formularze; Esc, tło, blokada scrolla, fokus |
| `AmountInput`, `SearchInput`, `RangeInput` | Inputs.tsx | kwota md 48 / lg 56 px, błąd zastępuje podpowiedź, szybkie kwoty; wyszukiwarka `plain` / `bar` |
| `Note` (info / warn, title), `Alert`, `Footnote` | Note.tsx | przypis → notka → ostrzeżenie → zdarzenie |
| `Checkbox` (menu / inline / card), `Switch` | Checkbox.tsx | jeden grafitowy kwadrat 18 px |
| `LoadMore` | LoadMore.tsx | „Załaduj więcej (n)” / „Zwiń”, wzorzec Struktury |
| `Potwierdzenie` | Potwierdzenie.tsx | karta 480 px po zleceniu, nagłówek ekranu znika |
| `DropdownV10`, `AccountFilterV10`, `DateRangeV10` | — | menu przez `useMenuAlign` (menuAlign.ts); `DateRangeV10 wstecz start value onChange` — zakresy wstecz dla historii; `miesiace presety min` — kalendarz miesięcy (dane miesięczne, Analiza FIO), własna lista gotowych zakresów |
| `GroupTableV10({head, groups, sum, open, onToggle, cols})` | GroupTableV10.tsx | tabela z grupami: wiersz grupy (suma, średnia, liczba) rozwija pozycje, „Razem” w stopce; otwarte grupy trzyma ekran, „Rozwiń wszystkie” w nagłówku sekcji; `cols` gdy parametrów ≠ 2; pozycja z `onOpen` prowadzi dalej; telefon: `meta` / `meta2` zamiast kolumn |
| `MenuButtonV10({label, items, primary, icon})` | MenuButtonV10.tsx | kilka akcji jednego rodzaju pod jednym przyciskiem z listą („Nowe zlecenie”, „Dokumenty”); `primary` tylko dla głównej akcji ekranu |
| `FlowChartV10({pts, ops, stats, head, tip, czas, onZoom})` | FlowChartV10.tsx | wpływy: wartość kontra wpłacone, znaczniki +/−; AM (`stats`) i ekran funduszu (`head` — własne liczby, `czas` — punkty w dni wyceny, `onZoom` — przybliżenie zakresu); na telefonie rysowany w 220 px |
| `AccountSwitch` | AccountSwitch.tsx | przełącznik rachunku w nagłówku |
| `CashDrawerV10` | CashDrawerV10.tsx | panel z prawej z kafelków gotówki |
| `Amount`, `Pills`, `KeyValue` | ui.tsx | kwota z mniejszymi groszami, przełącznik, para etykieta–wartość |
| `OpStatus`, `OpType` | OpsBitsV10.tsx | statusy i typy operacji |
| `CashOverview`, `LegendRow`, `AssetCard` | Portfolio.tsx | wzorce Portfela |
| `SummaryCard`, `FlowsLegend`, `InterestChart`, `FlowsChart`, `EmptyCurrency` | CorpBondsV10.tsx | wzorce Obligacji |

Formatowanie pól kwot: `zl` / `parseZl` z `kwota.ts`.

## Wzorce sekcji

- **Sekcja:** `section.corpSection` → `corpSection__head` (tytuł `sectionTitle` po lewej, `corpSection__actions` po prawej: filtry, eksport, przyciski) → karta.
- **Karta z tabelą:** `corpCard corpShell` → `corpShell__inner` (biała, wiersze) → `corpShell__foot` (szara stopka: licznik po lewej, link po prawej).
- **Operacje (wzorzec Obligacji):** filtry okresu i typu + „Eksport XLS” w nagłówku; kolumny Data, Typ operacji, Instrument, Kwota, Status; 5 ostatnich; stopka „Wyświetlono X z Y operacji” + „Zobacz wszystkie w Operacjach”.
- **Fundusze Inwestycyjne Otwarte (`FioV10`, dane `fioV10.ts`):** układ Obligacji; struktura funduszy (jednostki do 3 miejsc, wycena jednostki z datą — wycena dzienna; Wartość / Wynik 12M) i Pełna tabela (`FundsFullTable`, wspólna z FIZ); „Zlecenia w realizacji” tylko gdy coś czeka (status jak w gotówce); Analiza ze zmianą wyceny miesiąc po miesiącu; bez okien wykupu; akcja klasy „Zleć odkupienie” (jedyny grafitowy przycisk, zawsze widoczna — odkupienie w każdy dzień wyceny) obok zakresu rachunków; formularz w `Modal` sm: pozycja fundusz × rachunek → kwota PLN z chipem „Wszystkie jednostki” → potwierdzenie → przyjęte; nowe zlecenie trafia do „Zleceń w realizacji” jako „W rozliczeniu”; obok jasny przycisk „Kup jednostki” — ten sam formularz (`ZlecenieFioOkno typ`), limit = wolna gotówka PLN na rachunku, zlecenie jako „Środki zablokowane”.
- **FIO po rozmowie z T. Miłkosiem (28.12.2026):** karta wartości: Średnie ryzyko (SRI ważone wartością) zamiast ostatniej wyceny, licznik TFI, piąty kafel „Dywidendy 12M” tylko przy funduszu dywidendowym (`resultCard__stats--5`); przełącznik walut Łącznie / PLN / EUR / USD jak w obligacjach (pusta waluta z innymi walutami); „Ekspozycja portfela” — paski udziału z przełącznikiem Klasy / Ryzyko w nagłówku; Analiza: siedem okresów → kalendarz miesięcy (start 12M), stopa i wynik rozbite na bieżące / historyczne (`irrParts`, `bezZakresu`); Struktura portfela = `GroupTableV10` (klasy → fundusze, kolumny Ryzyko, Udział, Wartość, Wynik 12M % i PLN), jednostki i wycena tylko w Pełnej tabeli; „Kup jednostki” i „Zleć odkupienie” = jeden `MenuButtonV10 primary` „Nowe zlecenie”.
- **Ekran funduszu FIO (`FioFundV10`, dane `fioFundDetail.ts`):** wejście z wiersza funduszu w Strukturze; okruszki do FIO; karta wartości (wpłacone, wynik od zakupu, średnia cena nabycia, wycena jednostki z datą, dywidendy); „Twoje środki w okresie” = `FlowChartV10` w dni wyceny z nabyciami (numer zlecenia w dymku, klik przewija do operacji) i przybliżeniem; „Rejestry i nabycia” = `GroupTableV10` (rachunki → nabycia z datą wyceny i numerem zlecenia); zlecenia w realizacji tylko gdy coś czeka; „O funduszu” (polityka, parametry, stopy funduszu i benchmarku) z „Dokumentami” jako `MenuButtonV10` w nagłówku; historia operacji z kolumną numeru zlecenia. Telefon: okruszki jako „‹ Fundusze Inwestycyjne Otwarte”, reszta jak FIO.
- **FIZ po rozmowie z T. Miłkosiem (28.12.2026):** bez dopisku z datą wyceny przy wartości bieżącej; kafel „Dochody 12M” z najbliższą wypłatą tylko przy funduszu wypłacającym; Analiza jak FIO (siedem okresów z kalendarzem, stopa i wynik bieżące / historyczne, `bezZakresu`); Struktura portfela = `GroupTableV10` fundusz → serie certyfikatów (`fizSerie`, dane `serie` w `fizV10.ts`): certyfikaty, cena nabycia, wycena z datą, wykup z częstotliwością (`fioGrp__stack`), wartość, wynik od zakupu % i PLN; bez ekspozycji, średniego ryzyka, licznika TFI i walut (1–2 fundusze, prawie wszystkie dłużne).
- **Fundusze Inwestycyjne Zamknięte (`FizV10`, dane `fizV10.ts`):** układ Obligacji; akcja klasy „Złóż żądanie wykupu” (jedyny grafitowy przycisk) obok zakresu rachunków w `corpHead__scope`, widoczna tylko przy otwartym oknie; struktura funduszy (wycena certyfikatu z datą, najbliższy wykup z częstotliwością); Analiza z wypłaconymi dochodami; „Okna wykupu” zamiast zapadalności — status `OpStatus tone label onClick` („Otwarte do 15.12” otwiera formularz, „Złożone · N szt.”); formularz w `Modal` sm: fundusz → liczba certyfikatów (`AmountInput integer`) → potwierdzenie → przyjęte.
- **Historia operacji (`OperacjeV10`, dane `operacjeV10.ts`):** nagłówek jak Obligacje (`corpHead--center`): tytuł po lewej, filtr strony w `corpHead__dock` (zakres dat wstecz, rachunki, typ, „Wyczyść filtry”); pod nim karta wyniku (`resultCard`): „Wynik w zakresie” + 4 kafle z tego samego zbioru; tabela z kolumną Rachunek, 20 wierszy + „Załaduj więcej”, filtr lokalny „Zakres tabeli” i „Eksport CSV” w nagłówku sekcji. Linki „Zobacz wszystkie w Operacjach” → `useOpsNav()`.
- **Kafelki gotówki:** `cashCard` — etykieta + strzałka, kwota, jedna linia, PLN i EUR bez kresek; klik otwiera `CashDrawerV10`.
- **Wiersz z przejściem:** strzałka jako znak `›` w kolorze `--chev` (jak w strukturze Obligacji); wiersz bez ekranu docelowego bez strzałki.
- **Brak wyników w tabeli:** `corpNote otEmpty`, nagłówki i filtry zostają.
- **Dymki (tooltipy):** jeden styl jak na wykresach Obligacji (`.chartTip`) — tło `--value-strong`, tytuł 13 px przygaszony (biały 62%), wiersze 13 px białe, wartość 500 po prawej, promień 10 px.
- **Ostrzeżenia:** bursztyn tylko z tokenów `--c-partial` / `--c-partial-bg`.
- **Akcje gotówki:** Wpłać (główny), Wypłać, Przelej — zwykłe przyciski, jak na Portfelu.

## Storybook

- Stories w `stories/` (poza `src`), sekcje: Start, Tokeny, Podstawy, Kontenery, Dane, Wykresy, Domenowe, Wzorce (`!autodocs`).
- Każdy nowy komponent = osobny commit z story. Opis w JSDoc nad `meta` po polsku: kiedy używać, warianty, gdzie w apce.
- Story używa prawdziwych danych z `src/data`. Panele i modale: `docs: { story: { inline: false, height: '680–720px' } }`.
- Komponenty zależne od kontekstu (rozmiar dziedziczony z wiersza) dostają własny rozmiar w CSS, żeby wyglądały tak samo w story i w apce.

## Przepływ pracy

1. Przeczytaj kod ekranu i wzorca, którego dotyczy zmiana.
2. Zmień kod; najpierw użyj komponentu z listy, dopiero potem twórz nowy.
3. Typy (filtruj szum TS2307, TS7026, TS7006, TS2875, TS7053, TS2322, „Property 'key'”):
   `npx tsc --ignoreConfig --noEmit --jsx react-jsx --target es2020 --module esnext --moduleResolution bundler --skipLibCheck --strict --noUnusedLocals src/App.tsx`
4. Build lokalny esbuild do `/tmp/pv`, zrzut ekranu (Playwright, `localStorage ms-client=dj, ms-style=13`), obejrzyj wynik.
5. **Regresja wzorców:** zrzuty Portfela, Portfel-aktywa, Portfel-rachunki, Obligacji, Pełnej tabeli, Historii operacji, FIZ i FIO porównane z `docs/design-system/ref/ref-*.png` — musi być 0 px różnicy.
6. Osobny commit na jedną skończoną zmianę, push na `main`, poczekaj na zielony deploy (GitHub Pages: apka i `/storybook/`).
7. Raport po polsku, krótko: co zmienione, co sprawdzone, czego nie dało się sprawdzić, lista decyzji do podjęcia.
- **Długie tabele** (Oferta: obligacje GPW, fundusze, certyfikaty): bez stronicowania — ten sam „Załaduj więcej” co w Obligacjach, dokleja kolejne 25 wierszy pod spodem („Załaduj więcej (25)”), licznik w stopce „75 z 292 serii”; po dojściu do końca „Zwiń”. Zmiana filtrów, wyszukiwania lub sortowania wraca do pierwszych 25. W pełnej tabeli nagłówek kolumn przyklejony.

- **RWD (telefon < 768 px)** — tylko nr 13 (telefon zawsze otwiera nr 13); zrobione: Portfel, Obligacje korporacyjne, Obligacje skarbowe, Asset Management (lista i strategia), FIO i FIZ. Reguły pod `@media (max-width: 767px)` i `[data-v12] .<ekran>Screen` — desktop i tablet bez zmian.
  - **Wspólne:** menu główne pod przyciskiem w nagłówku; waluty w ciemnej belce przyklejonej do dołu (najwyżej 400 px, wyśrodkowana); ekran bez bocznych marginesów, treść 16 px od krawędzi; kwoty bez łamania; kontrolki sekcji pod tytułem na całą szerokość (krótki tytuł + jeden filtr mogą zostać w rzędzie, dwa filtry po połowie, eksport jako sam okrągły przycisk z ikoną).
  - **Pierścień struktury (`RingV10`)** zamiast mozaiki/treemapy: jasne pole segmentu i pełny kolor na zewnętrznej krawędzi, przerwy między segmentami, gotówka w paski; w środku liczba i suma, po dotknięciu nazwa, udział i kwota. Do 7 pozycji każda ma segment; od 8 — pięć największych i „Pozostali (N)” w ciepłej szarości, pod legendą „Pokaż wszystkich (N)” (rozwinięte z wcięciem, przygaszone) / „Zwiń do pierwszej piątki”. Portfel: `AllocationDonut`; emitenci: `IssuerRing` (stonowana paleta mozaiki nr 13).
  - **Tabele → listy:** bez nagłówka kolumn; w pierwszej linii nazwa i najważniejsza kwota (wynik na zielono), pod spodem szare szczegóły, etykiety kolumn wracają jako podpisy („wykup …”, „stopa zwrotu …”, „Zainwestowano / Otrzymano”). Wiersz z własną kartą nadal ją otwiera. „Pełna tabela” na telefonie schowana. Daty i kwoty bez własnego miejsca w pierwszej linii idą niżej jako „etykieta — wartość” (okna wykupu FIZ, Zainwestowano/Otrzymano). Akcje klasy pod filtrem rachunków: dwie po połowie, jedna na całą szerokość.
  - **Wykresy bez dymków:** dotknięcie słupka wybiera go (reszta przygaszona); wartość pokazuje karta (odsetki — kwota i miesiąc w nagłówku karty) albo stały wiersz nad wykresem (zapadalność — na start najbliższy wykup). Legenda, która powtarza wiersz, znika. Wykres liniowy (kurs strategii): palec przesuwa punkt, liczby nad wykresem pokazują ten dzień, po puszczeniu wracają do całego okresu; bez zaznaczania zakresu. Wiersz wybranego miesiąca na zapadalności: na start najbliższy wykup, a gdy go nie ma w okresie (skarbowe) — najbliższy przepływ. Słupki analizy funduszy: stuknięcie wybiera miesiąc, kwota karty to suma miesiąca, przy dwóch seriach podpis rozpisuje obie. Znaczniki operacji na wykresie: stuknięcie pokazuje operację w polu pod liczbami, drugie chowa. Hook `useTelefon()`.
  - **Siatki:** karty klas/rachunków w jednej kolumnie (560–767 px: dwie), karty gotówki przesuwane palcem, wskaźniki 2×2. Karty w dwóch–trzech kolumnach (strategie AM, ekspozycja/opłaty) jedna pod drugą; wartość łączna ekranu pod tytułem, wyrównana do lewej; pary etykieta–wartość (informacje o strategii) w jednej kolumnie.
  - **Ścieżka** w jednej linii, nazwa bieżącej strony z wielokropkiem. W liście z kwotami skraca się tylko nazwa, kwota zawsze cała. Liczby, które muszą zmieścić się po dwie w rzędzie od 360 px, mogą mieć rozmiar zależny od szerokości (`clamp`).
  - Klasy ekranów `portfelScreen`, `corpScreen`, `amScreen` (+ `amDetail` na strategii), `skarbScreen`, `fioScreen`, `fizScreen` (wspólne reguły przez `:is(.fioScreen, .fizScreen)`); refy `ref-portfel-mobile.png`, `ref-portfel-mobile-rachunki.png`, `ref-corp-mobile.png`, `ref-am-mobile.png`, `ref-am-strategia-mobile.png`, `ref-fio-mobile.png`, `ref-fiz-mobile.png`, `ref-skarb-mobile.png` (390 px, bez animacji). Storybook: „Wzorce / … — telefon”, pierścienie i wykresy w ramce 390 px.

- **Wybór w formularzach** (`ChoiceV10`): decyzja tak/nie zmieniająca zlecenie → `ToggleCard` (przełącznik po prawej, `locked` gdy jedyna możliwość); wybór jednego z 2–3 rachunków → `PickTiles` (ikona, nazwa, numer, stopka z czasem realizacji lub wolną gotówką). Fundusze, rachunki przy wpłacie/wypłacie gotówki i każda dłuższa lista → `PickSelect` (karta z wybraną opcją, lista jako dropdown nad treścią z wyszukiwarką — okno nie zmienia wysokości).
