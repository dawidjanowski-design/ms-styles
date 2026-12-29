import type { Meta, StoryObj } from '@storybook/react';
import { useState, type ReactNode } from 'react';
import { AllocationChart, AllocationDonut, Legend } from '../../src/components/Portfolio';
import { FlowsChart, FlowsLegend, InterestChart } from '../../src/components/CorpBondsV10';
import { AmChartV10 } from '../../src/components/AmChartV10';
import { AmFlowV10 } from '../../src/components/AmFlowV10';
import { Donut } from '../../src/components/AmListaV10';
import { V10_ALLOCATION } from '../../src/data/portfolio';
import { CORP_WIDGETS } from '../../src/data/corpV10';
import { VIEWS } from '../../src/data/currencies';
import { FundAnalysisV10 } from '../../src/components/FundAnalysisV10';
import { Exposure, FIO_ANALIZA } from '../../src/components/FioV10';
import { FundFlow } from '../../src/components/FioFundV10';
import { FIO_FUNDS } from '../../src/data/fioV10';
import { FIZ_ANALIZA } from '../../src/components/FizV10';

/**
 * Wykresy z ekranów Portfela, Obligacji i Asset Management. Każdy reaguje na hover
 * (podświetlenie + dymek), część także na klik i klawiaturę.
 */
const meta: Meta = { title: 'Wykresy/Wykresy', parameters: { layout: 'padded' } };
export default meta;
type S = StoryObj;

const Karta = ({ children, w = 1240 }: { children: ReactNode; w?: number }) => (
  <div className="acctCard" style={{ maxWidth: w, padding: 20 }}>
    {children}
  </div>
);

/** Alokacja portfela: segmenty klas aktywów proporcjonalnie do udziału, pod spodem legenda. Hover na segmencie albo wierszu legendy wyróżnia klasę w obu miejscach; najechanie na Gotówkę pokazuje dymek z rozbiciem na waluty (jak na Pulpicie). */
export const Alokacja: S = {
  name: 'Alokacja portfela',
  render: () => {
    const [hot, setHot] = useState<string | null>(null);
    return (
      <Karta>
        <AllocationChart rows={V10_ALLOCATION} styleId="10" hot={hot} setHot={setHot} />
        <Legend rows={V10_ALLOCATION} styleId="10" hot={hot} setHot={setHot} onOpenAsset={() => {}} cashTooltip cashCards={VIEWS['Łącznie'].cashCards} total={VIEWS['Łącznie'].total} />
      </Karta>
    );
  },
};

/** Alokacja na telefonie (Portfel, nr 13, poniżej 768 px): ta sama struktura jako pierścień zamiast mozaiki. Segment to jasne pole w kolorze klasy z pełnym kolorem na zewnętrznej krawędzi — jak ciało i stopka słupka w mozaice; między segmentami wąskie przerwy, gotówka w paski. W środku liczba klas; dotknięcie segmentu albo wiersza legendy pokazuje nazwę klasy, udział i kwotę, reszta się przygasza, drugie dotknięcie wraca. Na tablecie i desktopie zostaje mozaika. */
export const AlokacjaTelefon: S = {
  name: 'Alokacja portfela — telefon (pierścień)',
  render: () => {
    const [hot, setHot] = useState<string | null>(null);
    return (
      <div style={{ width: 390 }}>
        {/* Na ekranie pierścień pokazuje media query telefonu; tu wymuszony, żeby był widoczny w każdej szerokości podglądu. */}
        <style>{`.sbDonut .allocDonut { display: block; position: relative; width: 240px; height: 240px; margin: 0 auto 8px; }`}</style>
        <div className="screen sbDonut" style={{ padding: '24px 16px', borderRadius: 20 }}>
          <AllocationDonut rows={V10_ALLOCATION} styleId="10" hot={hot} setHot={setHot} />
          <Legend rows={V10_ALLOCATION} styleId="10" hot={hot} setHot={setHot} onOpenAsset={() => {}} cashCards={VIEWS['Łącznie'].cashCards} total={VIEWS['Łącznie'].total} />
        </div>
      </div>
    );
  },
};

/** Wypłacone odsetki: słupki miesięczne, dymek z kwotą. */
export const Odsetki: S = {
  name: 'Odsetki (słupki miesięczne)',
  render: () => (
    <div className="corpWidget" style={{ maxWidth: 400 }}>
      <span className="corpWidget__title">Wypłacone odsetki</span>
      <span className="corpWidget__value">48 220,00 PLN</span>
      <InterestChart bars={CORP_WIDGETS.find((w) => w.bars)!.bars!} />
    </div>
  ),
};

/* Telefon: podglad w ramce 390 px (te same reguly co ponizej 768 px w aplikacji). */
const TELEFON = {
  layout: 'fullscreen',
  viewport: {
    viewports: { telefon: { name: 'Telefon 390', styles: { width: '390px', height: '844px' }, type: 'mobile' } },
    defaultViewport: 'telefon',
  },
};

/** Odsetki na telefonie: bez dymka. Dotknięcie słupka podmienia kwotę i podpis w karcie na wybrany miesiąc, wybrany słupek w pełnym kolorze, reszta przygaszona; drugie dotknięcie wraca do sumy. */
export const OdsetkiTelefon: S = {
  name: 'Odsetki — telefon (wybór słupka)',
  tags: ['!autodocs'],
  parameters: TELEFON,
  render: () => {
    const bars = CORP_WIDGETS.find((w) => w.bars)!.bars!;
    const [pick, setPick] = useState<number | null>(null);
    return (
      <div style={{ padding: 16 }}>
        <div className="corpWidget">
          <span className="corpWidget__title">Wypłacone odsetki</span>
          <span className="corpWidget__value">{pick === null ? '48 220,00 PLN' : bars[pick].text}</span>
          <span className="corpWidget__sub">{pick === null ? 'w tym 12 480,00 PLN z pozycji zamkniętych' : bars[pick].label}</span>
          <InterestChart bars={bars} pick={pick} onPick={setPick} />
        </div>
      </div>
    );
  },
};

/** Przepływy z obligacji: wartość nominalna (wykupy) i odsetki w kolejnych miesiącach, z legendą jak na ekranie Obligacji. */
export const Przeplywy: S = {
  name: 'Przepływy (odsetki i wykupy)',
  render: () => (
    <div className="corpCard" style={{ maxWidth: 1240 }}>
      <FlowsLegend />
      <FlowsChart />
    </div>
  ),
};

/** Przepływy na telefonie: bez dymka. Nad wykresem wiersz wybranego miesiąca — nominał, odsetki i opis wykupu; na start najbliższy miesiąc z wykupem. Dotknięcie słupka zmienia wybór, reszta słupków przygaszona. Legenda schowana (powtarzałaby wiersz). */
export const PrzeplywyTelefon: S = {
  name: 'Przepływy — telefon (wybrany miesiąc)',
  tags: ['!autodocs'],
  parameters: TELEFON,
  render: () => (
    <div style={{ padding: 16 }}>
      <div className="corpCard" style={{ padding: 16 }}>
        <FlowsChart />
      </div>
    </div>
  ),
};

/** Kurs strategii: linia strategii i benchmarku, okresy, przeciągnięcie porównuje dwa dni, strzałki przesuwają punkt. */
export const KursStrategii: S = {
  name: 'Kurs strategii (linia)',
  render: () => (
    <div style={{ maxWidth: 1240 }}>
      <AmChartV10 ytd={4.92} benchmark="WIBOR 6M + 1,5 p.p." />
    </div>
  ),
};

/** Kurs strategii na telefonie: bez dymka i bez zaznaczania zakresu. Palec przesuwa punkt, a liczby nad wykresem pokazują ten dzień; po puszczeniu wracają do całego okresu. Benchmark i okresy nad wykresem na całą szerokość. */
export const KursStrategiiTelefon: S = {
  name: 'Kurs strategii — telefon',
  tags: ['!autodocs'],
  parameters: TELEFON,
  render: () => (
    <div className="amScreen" style={{ padding: 16 }}>
      <AmChartV10 ytd={4.92} benchmark="WIBOR 6M + 1,5 p.p." />
    </div>
  ),
};

/** Wpłacony kapitał kontra wartość (`FlowChartV10`, wspólny dla strategii AM i ekranu funduszu): linia schodkowa wpłat, linia wartości, pole wyniku, znaczniki operacji. W dniu wpłaty obie linie skaczą pionowo razem ze znacznikiem. */
export const WplaconeWartosc: S = {
  name: 'Wpłacone vs wartość',
  render: () => (
    <div style={{ maxWidth: 1240 }}>
      <AmFlowV10 onDodaj={() => {}} onWyplac={() => {}} />
    </div>
  ),
};

/** Wpłacone vs wartość na telefonie: liczby 2×2, bez dymka — stuknięcie w znacznik wpłaty/wypłaty pokazuje ją w czwartym polu pod liczbami, drugie stuknięcie chowa. */
export const WplaconeWartoscTelefon: S = {
  name: 'Wpłacone vs wartość — telefon',
  tags: ['!autodocs'],
  parameters: TELEFON,
  render: () => (
    <div className="amScreen" style={{ padding: 16 }}>
      <AmFlowV10 onDodaj={() => {}} onWyplac={() => {}} />
    </div>
  ),
};

/** Skład strategii: wykres kołowy zsynchronizowany z legendą (hover w obie strony, klawiatura). */
export const Sklad: S = {
  name: 'Skład (kołowy)',
  render: () => (
    <Karta w={760}>
      <Donut
        seg={[
          { name: 'Obligacje korporacyjne', value: 96400 },
          { name: 'Fundusze inwestycyjne otwarte', value: 58200 },
          { name: 'Rezerwa gotówkowa', value: 14146 },
        ]}
      />
    </Karta>
  ),
};

/** Analiza FIO: siedem okresów, więc zamiast pigułek wybór z kalendarzem miesięcy (gotowe zakresy po lewej, własny zakres w kalendarzu — wtedy tylko zmiana wyceny, stopa zwrotu „—”). Stopa zwrotu i wynik rozbite na bieżące (fundusze w portfelu) i historyczne / zrealizowane (fundusze sprzedane); bez wyboru zakresu pozycji (`bezZakresu`). */
export const AnalizaFIOKalendarz: S = {
  name: 'Analiza funduszy — FIO (kalendarz, bieżąca i historyczna)',
  render: () => (
    <div className="fioScreen" style={{ maxWidth: 1280, minHeight: 760 }}>
      <FundAnalysisV10 okresy={FIO_ANALIZA} start="12M" bezZakresu title="Analiza portfela" sub="zmiana wyceny jednostek miesiąc po miesiącu" />
    </div>
  ),
};

/** Ekspozycja portfela FIO: paski udziału (jak w strategii AM) z liczbą funduszy i kwotą. Przełącznik Klasy / Ryzyko w nagłówku sekcji: klasy aktywów albo poziomy SRI ze średnią w podtytule. */
export const Ekspozycja: S = {
  name: 'Ekspozycja — klasy aktywów / ryzyko SRI',
  render: () => (
    <div className="fioScreen" style={{ maxWidth: 1180 }}>
      <Exposure />
    </div>
  ),
};

/** Wykres wpływów na ekranie funduszu (`FlowChartV10` z opcjami): punkty tylko w dni wyceny (`czas` — oś według dat), nad wykresem wycena jednostki, wartość i wynik od zakupu z dywidendami (`head`), znaczniki „+” to nabycia z numerem zlecenia w dymku. Przeciągnięcie zaznacza zakres → „Przybliż zakres” (okres „Inne”). */
export const WplywyFunduszu: S = {
  name: 'Wpływy funduszu (dni wyceny, przybliżenie)',
  render: () => (
    <div className="fioScreen fioFundScreen" style={{ maxWidth: 1240 }}>
      <FundFlow f={FIO_FUNDS.find((f) => f.id === 'skarbiec')!} onOpenOp={() => {}} />
    </div>
  ),
};

/** Wpływy funduszu na telefonie: liczby w siatce (wynik w pełnym wierszu), wykres 220 px na całą szerokość, palec przesuwa dzień — bez zaznaczania zakresu. */
export const WplywyFunduszuTelefon: S = {
  name: 'Wpływy funduszu — telefon',
  tags: ['!autodocs'],
  parameters: TELEFON,
  render: () => (
    <div className="fioScreen fioFundScreen" style={{ padding: 16 }}>
      <FundFlow f={FIO_FUNDS.find((f) => f.id === 'skarbiec')!} onOpenOp={() => {}} />
    </div>
  ),
};

/** Analiza funduszy (FIO, FIZ): szeroki wykres zmiany wyceny miesiąc po miesiącu, pod nim jedna karta — stopa zwrotu i wynik z rozbiciem. Okres (12M / 24M / Od początku) i zakres pozycji podmieniają cały komplet: słupki, sumę, stopę zwrotu i wynik. Słupki rosną od osi przy wejściu w widok i po zmianie okresu. Kolory: petrol (FIO), ochra (FIZ) z jaśniejszą drugą serią. */
export const AnalizaFIO: S = {
  name: 'Analiza funduszy — FIO',
  render: () => (
    <div className="fioScreen" style={{ maxWidth: 1280 }}>
      <FundAnalysisV10 okresy={FIO_ANALIZA} start="12M" title="Zmiana wyceny" sub="posiadane jednostki, miesiąc po miesiącu" />
    </div>
  ),
};

/** Ten sam komponent z dwiema seriami: zmiana wyceny certyfikatów (raz na kwartał) i jaśniejsze dochody ułożone na niej; legenda w prawym górnym rogu. Jak FIO: siedem okresów z kalendarzem miesięcy, stopa i wynik rozbite na bieżące (certyfikaty w portfelu) i historyczne (fundusze wykupione). */
export const AnalizaFIZ: S = {
  name: 'Analiza funduszy — FIZ (dwie serie)',
  render: () => (
    <div className="fizScreen" style={{ maxWidth: 1280 }}>
      <FundAnalysisV10 okresy={FIZ_ANALIZA} start="12M" bezZakresu title="Zmiana wyceny i dochody" sub="wycena certyfikatów raz na kwartał, dochody wypłacone przez fundusze" />
    </div>
  ),
};

/** Analiza FIZ na telefonie: bez dymka. Stuknięcie w słupek wybiera miesiąc (reszta przygaszona) — kwota karty to suma miesiąca, podpis rozpisuje zmianę wyceny i dochody; drugie stuknięcie wraca do sumy okresu. Legenda pod tytułem, stopa zwrotu nad wynikiem. */
export const AnalizaFIZTelefon: S = {
  name: 'Analiza funduszy — telefon (wybór miesiąca)',
  tags: ['!autodocs'],
  parameters: TELEFON,
  render: () => (
    <div className="fizScreen" style={{ padding: 16 }}>
      <FundAnalysisV10 okresy={FIZ_ANALIZA} start="12M" bezZakresu title="Zmiana wyceny i dochody" sub="wycena certyfikatów raz na kwartał, dochody wypłacone przez fundusze" />
    </div>
  ),
};
