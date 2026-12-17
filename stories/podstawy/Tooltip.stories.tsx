import type { Meta, StoryObj } from '@storybook/react';
import { CashTip } from '../../src/components/Portfolio';
import { Tooltip } from '../../src/components/CorpBondsV10';

/**
 * Dymki (tooltipy). W stories pokazane na stałe; w aplikacji pojawiają się po najechaniu
 * albo przy fokusie z klawiatury (fade + przesunięcie 4 px, 0,16 s).
 *
 * Dziś są trzy style dymków — do ujednolicenia (decyzja D21 w audycie):
 * jasny dymek gotówki (Pulpit), ciemny dymek wykresów Obligacji i jasny dymek wykresów Asset Management.
 */
const meta: Meta = { title: 'Podstawy/Tooltip', parameters: { layout: 'padded' } };
export default meta;
type S = StoryObj;

/** Pulpit: najechanie na „Gotówka” w legendzie alokacji — rozbicie wolnej gotówki na waluty. */
export const Gotowka: S = {
  name: 'Gotówka (Pulpit)',
  render: () => (
    <div className="sbTipStage" style={{ width: 420, minHeight: 260 }}>
      <div className="sbTipForce">
        <CashTip>
          <div className="legendRow" style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13 }}>
            <span className="legendRow__name">Gotówka</span>
            <span className="legendRow__value">348 354,00 PLN</span>
          </div>
        </CashTip>
      </div>
    </div>
  ),
};

/** Obligacje: dymek nad słupkiem wykresu odsetek i przepływów. Przy krawędzi wykresu przykleja się do niej. */
export const Wykres: S = {
  name: 'Wykres (Obligacje)',
  render: () => (
    <div style={{ paddingTop: 120 }}>
    <div style={{ position: 'relative', width: 420, height: 120 }}>
      <Tooltip at={50}>
        <span className="chartTip__title">XI 2026</span>
        <span className="chartTip__row">
          <span className="chartTip__dot" style={{ background: 'var(--c-corp)' }} />
          Wartość nominalna<strong>200 000,00 PLN</strong>
        </span>
        <span className="chartTip__row">
          <span className="chartTip__dot" style={{ background: 'var(--c-interest, var(--c-corp-soft))' }} />
          Odsetki<strong>4 120,00 PLN</strong>
        </span>
      </Tooltip>
      <div style={{ position: 'absolute', left: '45%', bottom: 0, width: '10%', height: '100%', borderRadius: 4, background: 'var(--c-corp)' }} />
    </div>
    </div>
  ),
};

/** Asset Management: dymek przy punkcie na wykresie kursu strategii. */
export const Strategia: S = {
  name: 'Wykres (Asset Management)',
  render: () => (
    <div style={{ position: 'relative', width: 420, height: 140 }}>
      <div className="amTip" style={{ left: 210, top: 10 }}>
        <span className="amTip__date">04.08.2026</span>
        <span className="amTip__row">
          <i className="amDot amDot--st" />
          Strategia <strong>+2,81%</strong>
        </span>
        <span className="amTip__row">
          <i className="amDot amDot--bm" />
          Benchmark <strong>+3,05%</strong>
        </span>
      </div>
    </div>
  ),
};
