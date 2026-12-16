import type { Meta, StoryObj } from '@storybook/react';
import { useState } from 'react';
import { AppHeader } from '../../src/components/ui';

/** Nagłówek aplikacji: logo, nawigacja główna, powiadomienia, użytkownik. */
const meta: Meta<typeof AppHeader> = {
  title: 'Kontenery/AppHeader',
  component: AppHeader,
  parameters: { layout: 'fullscreen' },
  args: { active: 'Portfel', styleId: '10', client: 'dj' },
  argTypes: { active: { control: 'inline-radio', options: ['Pulpit', 'Portfel', 'Operacje', 'Oferta'] } },
  render: (args) => {
    const [a, setA] = useState(args.active);
    return <AppHeader {...args} active={a} onNavigate={setA} />;
  },
};
export default meta;
export const Domyslny: StoryObj<typeof AppHeader> = { name: 'Domyślny' };
