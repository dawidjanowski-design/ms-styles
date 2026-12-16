import type { Meta, StoryObj } from '@storybook/react';
import { useState } from 'react';
import { Pills } from '../../src/components/ui';

type P = { title: string; sub: string; actions: 'przełącznik' | 'przyciski' | 'brak'; card: 'elevated' | 'sunken' | 'outlined' };

/**
 * Sekcja = tytuł (i podtytuł) po lewej, akcje po prawej, **nad** kartą.
 * Karta ma trzy style (decyzja D19): `elevated` (biała z cieniem), `sunken` (szara z obrysem — tabela serii), `outlined` (biała z obrysem).
 */
const meta: Meta<P> = {
  title: 'Kontenery/Sekcja i karta',
  args: { title: 'Struktura portfela', sub: '9 serii · 7 emitentów', actions: 'przełącznik', card: 'elevated' },
  argTypes: {
    actions: { control: 'inline-radio', options: ['przełącznik', 'przyciski', 'brak'] },
    card: { control: 'inline-radio', options: ['elevated', 'sunken', 'outlined'] },
  },
  render: ({ title, sub, actions, card }) => {
    const [v, setV] = useState('Nominał');
    const cls = card === 'elevated' ? 'acctCard' : card === 'sunken' ? 'corpCard corpShell' : 'corpCard';
    return (
      <section className="corpSection">
        <div className="corpSection__head">
          <div className="corpSection__text">
            <h2 className="sectionTitle">{title}</h2>
            {sub && <p className="corpHead__sub">{sub}</p>}
          </div>
          <div className="corpSection__actions">
            {actions === 'przełącznik' && <Pills items={['Nominał', 'Wartość']} value={v} onChange={setV} />}
            {actions === 'przyciski' && (
              <>
                <button type="button" className="btn btn--primary">Dodaj środki</button>
                <button type="button" className="btn">Wypłać środki</button>
              </>
            )}
          </div>
        </div>
        <div className={cls} style={{ minHeight: 160, padding: 20 }}>
          <span style={{ fontSize: 13, color: 'var(--muted)' }}>Treść karty</span>
        </div>
      </section>
    );
  },
};
export default meta;
type S = StoryObj<P>;
export const ZPrzelacznikiem: S = { name: 'Z przełącznikiem' };
export const ZPrzyciskami: S = { name: 'Z przyciskami', args: { title: 'Twoje środki w okresie', sub: '31.12.2025 – 18.11.2026', actions: 'przyciski' } };
export const KartaSunken: S = { name: 'Karta sunken', args: { card: 'sunken' } };
export const KartaOutlined: S = { name: 'Karta outlined', args: { card: 'outlined' } };
