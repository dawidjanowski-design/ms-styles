import type { Meta, StoryObj } from '@storybook/react';
import { useState } from 'react';
import { AppHeader } from '../../src/components/ui';
import { PortfolioScreen } from '../../src/components/Portfolio';
import { CorpBondsV10 } from '../../src/components/CorpBondsV10';
import { OperacjeV10 } from '../../src/components/OperacjeV10';
import { FizV10 } from '../../src/components/FizV10';
import { FioV10 } from '../../src/components/FioV10';
import { AmListaV10 } from '../../src/components/AmListaV10';
import { SkarbBondsV10 } from '../../src/components/SkarbBondsV10';
import { AmStrategiaV10 } from '../../src/components/AmStrategiaV10';
import { CURRENCIES, type Currency } from '../../src/data/currencies';

/**
 * Ekrany wzorcowe stylistyki nr 13. Każdy komponent DS ma je odtwarzać 1:1 —
 * screeny referencyjne: `docs/design-system/ref/`.
 */
const meta: Meta = { title: 'Wzorce/Ekrany', tags: ['!autodocs'], parameters: { layout: 'fullscreen', a11y: { disable: true } } };
export default meta;

export const Portfel: StoryObj = {
  render: () => {
    const [cur, setCur] = useState<Currency>(CURRENCIES[0]);
    return (
      <>
        <AppHeader active="Portfel" styleId="10" client="dj" />
        <PortfolioScreen styleId="10" currency={cur} onCurrencyChange={setCur} onOpenAsset={() => {}} onOpenAccount={() => {}} onCash={() => {}} client="dj" variant="12" />
      </>
    );
  },
};

export const ObligacjeKorporacyjne: StoryObj = {
  name: 'Obligacje korporacyjne',
  render: () => {
    const [cur, setCur] = useState<Currency>(CURRENCIES[0]);
    return (
      <>
        <AppHeader active="Portfel" styleId="10" client="dj" />
        <CorpBondsV10 currency={cur} onCurrencyChange={setCur} onBack={() => {}} onOpenIssuer={() => {}} onOpenSeries={() => {}} variant="13" client="dj" />
      </>
    );
  },
};

/* Telefon (RWD, nr 13): podglad w ramce 390 px — reguly ponizej 768 px dzialaja same. */
const TELEFON = {
  viewport: {
    viewports: { telefon: { name: 'Telefon 390', styles: { width: '390px', height: '844px' }, type: 'mobile' } },
    defaultViewport: 'telefon',
  },
};

/** Portfel na telefonie: menu pod przyciskiem w nagłówku, waluty w ciemnej belce na dole, struktura jako pierścień, karty w jednej kolumnie. */
export const PortfelTelefon: StoryObj = {
  name: 'Portfel — telefon',
  parameters: TELEFON,
  render: () => {
    const [cur, setCur] = useState<Currency>(CURRENCIES[0]);
    return (
      <>
        <AppHeader active="Portfel" styleId="10" client="dj" />
        <PortfolioScreen styleId="10" currency={cur} onCurrencyChange={setCur} onOpenAsset={() => {}} onOpenAccount={() => {}} onCash={() => {}} client="dj" variant="12" />
      </>
    );
  },
};

/** Obligacje korporacyjne na telefonie: filtr rachunków na całą szerokość, waluty na dole, wskaźniki 2×2, pierścień emitentów z legendą, serie, zamknięte pozycje i operacje jako listy. */
export const ObligacjeKorporacyjneTelefon: StoryObj = {
  name: 'Obligacje korporacyjne — telefon',
  parameters: TELEFON,
  render: () => {
    const [cur, setCur] = useState<Currency>(CURRENCIES[0]);
    return (
      <>
        <AppHeader active="Portfel" styleId="10" client="dj" />
        <CorpBondsV10 currency={cur} onCurrencyChange={setCur} onBack={() => {}} onOpenIssuer={() => {}} onOpenSeries={() => {}} variant="13" client="dj" />
      </>
    );
  },
};

/** Asset Management na telefonie: wartość łączna pod tytułem, „Załóż nową strategię” na całą szerokość, pierścień składu pod danymi strategii, pozostałe strategie jedna pod drugą. */
export const AssetManagementTelefon: StoryObj = {
  name: 'Asset Management — telefon',
  parameters: TELEFON,
  render: () => (
    <>
      <AppHeader active="Portfel" styleId="10" client="dj" />
      <AmListaV10 client="dj" onBack={() => {}} onOpen={() => {}} onOferta={() => {}} />
    </>
  ),
};

/** Strategia AM na telefonie: ścieżka w jednej linii, filtry nad wykresami na całą szerokość, wykresy bez dymków (palec przesuwa punkt, stuknięcie w znacznik pokazuje operację pod liczbami), karty i informacje w jednej kolumnie. */
export const StrategiaAmTelefon: StoryObj = {
  name: 'Strategia AM — telefon',
  parameters: TELEFON,
  render: () => (
    <>
      <AppHeader active="Portfel" styleId="10" client="dj" />
      <AmStrategiaV10 onBack={() => {}} onList={() => {}} />
    </>
  ),
};

/** Historia operacji (Figma 1156:335): filtr strony w nagłówku, podsumowanie okresu, tabela z filtrem lokalnym i eksportem CSV. */
export const HistoriaOperacji: StoryObj = {
  name: 'Historia operacji',
  render: () => (
    <>
      <AppHeader active="Operacje" styleId="10" client="dj" />
      <OperacjeV10 client="dj" onBack={() => {}} />
    </>
  ),
};

/** Fundusze Inwestycyjne Zamknięte (wireframe B07): akcja klasy „Złóż żądanie wykupu” obok zakresu rachunków, okna wykupu zamiast zapadalności, dochody zamiast odsetek. */
export const FunduszeZamkniete: StoryObj = {
  name: 'Fundusze Inwestycyjne Zamknięte',
  render: () => (
    <>
      <AppHeader active="Portfel" styleId="10" client="dj" />
      <FizV10 onBack={() => {}} />
    </>
  ),
};

/** Fundusze Inwestycyjne Otwarte (wireframe B06): jednostki z wyceną dzienną, zlecenia w realizacji, zmiana wyceny zamiast odsetek. */
export const FunduszeOtwarte: StoryObj = {
  name: 'Fundusze Inwestycyjne Otwarte',
  render: () => (
    <>
      <AppHeader active="Portfel" styleId="10" client="dj" />
      <FioV10 onBack={() => {}} />
    </>
  ),
};

/** FIO na telefonie: filtr rachunków na całą szerokość, Kup / Zleć po połowie, wskaźniki 2×2, analiza bez dymków (stuknięcie wybiera miesiąc), struktura, zlecenia, zamknięte pozycje i operacje jako listy. */
export const FunduszeOtwarteTelefon: StoryObj = {
  name: 'Fundusze Inwestycyjne Otwarte — telefon',
  parameters: TELEFON,
  render: () => (
    <>
      <AppHeader active="Portfel" styleId="10" client="dj" />
      <FioV10 onBack={() => {}} />
    </>
  ),
};

/** FIZ na telefonie: jak FIO; „Złóż żądanie wykupu” na całą szerokość, okna wykupu jako lista z trzema datami. */
export const FunduszeZamknieteTelefon: StoryObj = {
  name: 'Fundusze Inwestycyjne Zamknięte — telefon',
  parameters: TELEFON,
  render: () => (
    <>
      <AppHeader active="Portfel" styleId="10" client="dj" />
      <FizV10 onBack={() => {}} />
    </>
  ),
};

/** Obligacje skarbowe na telefonie: jak korporacyjne bez pierścienia emitentów (jeden emitent) i bez walut. Wskaźniki 2×2, struktura, zamknięte pozycje i operacje jako listy, wykresy bez dymków (odsetki: stuknięcie wybiera miesiąc; zapadalność: wiersz wybranego miesiąca, na start najbliższy przepływ). */
export const ObligacjeSkarboweTelefon: StoryObj = {
  name: 'Obligacje skarbowe — telefon',
  parameters: TELEFON,
  render: () => (
    <>
      <AppHeader active="Portfel" styleId="10" client="dj" />
      <SkarbBondsV10 onBack={() => {}} client="dj" />
    </>
  ),
};
