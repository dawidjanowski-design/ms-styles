import type { Meta, StoryObj } from '@storybook/react';
import type { ReactElement } from 'react';
import * as I from '../../src/icons/Feather';

/** Ikony (Feather). Rozmiar 13–18 px, kolor dziedziczony z tekstu. */
const meta: Meta = { title: 'Podstawy/Ikony' };
export default meta;

export const Wszystkie: StoryObj = {
  render: () => (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(140px, 1fr))', gap: 12 }}>
      {Object.entries(I)
        .filter(([, C]) => typeof C === 'function')
        .map(([name, C]) => {
          const Icon = C as unknown as (p: { size?: number }) => ReactElement;
          return (
            <div key={name} className="acctCard" style={{ alignItems: 'center', gap: 10, padding: 16 }}>
              <Icon size={18} />
              <span style={{ fontSize: 13, color: 'var(--muted)' }}>{name}</span>
            </div>
          );
        })}
    </div>
  ),
};
