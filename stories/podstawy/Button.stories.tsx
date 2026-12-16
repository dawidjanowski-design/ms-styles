import type { Meta, StoryObj } from '@storybook/react';
import { ChevronDown, Download, Plus, Sliders } from '../../src/icons/Feather';

type P = { label: string; size: 'sm' | 'md'; variant: 'primary' | 'secondary'; icon: 'brak' | 'plus' | 'pobierz' | 'ustawienia' | 'strzałka'; disabled: boolean };
const ICON = { brak: null, plus: <Plus size={16} />, pobierz: <Download size={16} />, ustawienia: <Sliders size={16} />, 'strzałka': <ChevronDown size={14} /> };

/** Przycisk — dziś klasa CSS `.btn`. Główny (grafit) jest jeden na ekranie; reszta to drugorzędne (białe). */
const meta: Meta<P> = {
  title: 'Podstawy/Button',
  args: { label: 'Pełna tabela', size: 'md', variant: 'secondary', icon: 'brak', disabled: false },
  argTypes: {
    variant: { control: 'inline-radio', options: ['primary', 'secondary'] },
    size: { control: 'inline-radio', options: ['sm', 'md'], description: 'sm = 33 px (akcje gotówki), md = 36 px (nagłówki sekcji, Pełna tabela)' },
    icon: { control: 'select', options: Object.keys(ICON) },
  },
  render: ({ label, size, variant, icon, disabled }) => (
    /* sm = wysokosc przelacznika (33 px) — tak jak przyciski gotowki we wzorcu */
    <span className={size === 'sm' ? 'cash__actions' : undefined}>
    <button type="button" className={`btn ${variant === 'primary' ? 'btn--primary' : ''}`} disabled={disabled} aria-disabled={disabled}>
      {icon === 'strzałka' ? null : ICON[icon]}
      {label}
      {icon === 'strzałka' ? ICON[icon] : null}
    </button>
    </span>
  ),
};
export default meta;
type S = StoryObj<P>;

export const Drugorzedny: S = { name: 'Drugorzędny' };
export const Glowny: S = { name: 'Główny', args: { label: 'Wpłać', variant: 'primary' } };
export const ZIkona: S = { name: 'Z ikoną', args: { label: 'Eksport', icon: 'strzałka' } };
export const Wylaczony: S = { name: 'Wyłączony', args: { label: 'Dalej', variant: 'primary', disabled: true } };
export const Male: S = { name: 'Mały (sm)', args: { label: 'Wypłać', size: 'sm' } };
export const Grupa: S = {
  name: 'Grupa akcji gotówki',
  render: () => (
    <div className="cash__actions">
      <button type="button" className="btn btn--primary">Wpłać</button>
      <button type="button" className="btn">Wypłać</button>
      <button type="button" className="btn">Przelej</button>
    </div>
  ),
};
