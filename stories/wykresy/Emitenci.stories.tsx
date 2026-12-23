import type { Meta, StoryObj } from '@storybook/react';
import { IssuerMosaicV10, IssuerRing } from '../../src/components/IssuerMosaicV10';
import { CURRENCIES } from '../../src/data/currencies';

/** Struktura emitentów: mozaika (treemap) — wielkość kafelka = udział emitenta. Hover wyróżnia, klik otwiera emitenta. */
const meta: Meta<typeof IssuerMosaicV10> = {
  title: 'Wykresy/Struktura emitentów',
  component: IssuerMosaicV10,
  args: { currency: 'Łącznie', onOpenIssuer: () => {} },
  argTypes: { currency: { control: 'inline-radio', options: CURRENCIES } },
  decorators: [(S) => <div className="acctCard" style={{ maxWidth: 1240 }}><S /></div>],
};
export default meta;
type S = StoryObj<typeof IssuerMosaicV10>;

export const Mozaika: S = {};

/* Telefon (nr 13): pierscien emitentow z legenda — w ramce 390 px, bo na szerszym
   ekranie zostaje mozaika. */
const TELEFON = {
  layout: 'fullscreen',
  viewport: {
    viewports: { telefon: { name: 'Telefon 390', styles: { width: '390px', height: '844px' }, type: 'mobile' } },
    defaultViewport: 'telefon',
  },
};
const W_RAMCE = (rows: { id: string; title: string; value: number }[]) => (
  <div className="screenOuter corpScreen" style={{ paddingBottom: 0 }}>
    <div className="screen" style={{ minHeight: 0 }}>
      <section className="panel donutPanel">
        <div className="panel__head">
          <div className="result__titleRow">
            <h2 className="sectionTitle">Struktura emitentów</h2>
            <span className="panel__meta">{rows.length} emitentów</span>
          </div>
        </div>
        <IssuerRing rows={rows} suma={rows.reduce((a, r) => a + r.value, 0)} currency="Łącznie" onOpenIssuer={() => {}} />
      </section>
    </div>
  </div>
);
const SIEDMIU = [
  ['VEHIS', 720000], ['Nordvik Development', 280000], ['Cavatina Holding', 200000], ['Victoria Dom', 194922],
  ['Dekpol', 180000], ['PragmaGO', 165000], ['Polmax Energia', 53000],
].map(([t, v]) => ({ id: String(t), title: String(t), value: Number(v) }));
/* Przykład z 20 emitentami (dane szkicowe). */
const DWUDZIESTU = [
  ['VEHIS', 28.4], ['Nordvik Development', 11.2], ['Cavatina Holding', 8.1], ['Victoria Dom', 7.9], ['Dekpol', 7.2],
  ['PragmaGO', 4.6], ['Polmax Energia', 3.9], ['Echo Investment', 3.4], ['Kruk', 3.1], ['Ghelamco', 2.9],
  ['Archicom', 2.7], ['Best', 2.5], ['Marvipol', 2.4], ['Develia', 2.2], ['Atal', 2.1],
  ['Robyg', 1.9], ['Murapol', 1.8], ['Ronson', 1.6], ['Lokum Deweloper', 1.2], ['Unibep', 0.9],
].map(([t, p]) => ({ id: String(t), title: String(t), value: Math.round((Number(p) / 100) * 4218640) }));

/** Telefon, do 7 emitentów: każdy ma własny segment. W środku liczba i suma; dotknięcie segmentu albo wiersza legendy pokazuje emitenta (nazwa, udział, kwota), reszta się przygasza. */
export const PierscienTelefon: S = {
  name: 'Pierścień — telefon (7 emitentów)',
  tags: ['!autodocs'],
  parameters: TELEFON,
  render: () => W_RAMCE(SIEDMIU),
};

/** Telefon, od 8 emitentów: pięciu największych i „Pozostali (N)” w ciepłej szarości. Pod legendą „Pokaż wszystkich (N)” — rozwija resztę (z wcięciem, przygaszoną), „Zwiń do pierwszej piątki” wraca. */
export const PierscienTelefon20: S = {
  name: 'Pierścień — telefon (20 emitentów)',
  tags: ['!autodocs'],
  parameters: TELEFON,
  render: () => W_RAMCE(DWUDZIESTU),
};
