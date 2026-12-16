/* Bloki do stron „Tokeny” — wartosci czytane na zywo z CSS (stylistyka nr 13),
   wiec strona zawsze pokazuje to, co naprawde jest w tokens.css / app.css. */
import { useEffect, useState, type ReactNode } from 'react';
import { Unstyled } from '@storybook/blocks';

const css = (name: string) => getComputedStyle(document.documentElement).getPropertyValue(name).trim();

export type Tok = { name: string; v?: string; value?: string; role: string; note?: string };

function useVal(t: Tok) {
  const [val, setVal] = useState(t.value ?? '');
  useEffect(() => {
    if (t.v) setVal(css(t.v) || t.value || '—');
  }, [t.v, t.value]);
  return val;
}

const S = {
  table: { width: '100%', borderCollapse: 'collapse' as const, fontSize: 13, margin: '12px 0 28px' },
  th: { textAlign: 'left' as const, fontWeight: 500, color: 'var(--muted)', padding: '8px 12px', borderBottom: '1px solid var(--rule)' },
  td: { padding: '10px 12px', borderBottom: '1px solid var(--divider)', verticalAlign: 'middle' as const, color: 'var(--ink)' },
  code: { fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace', fontSize: 12, background: 'var(--screen-bg)', padding: '2px 6px', borderRadius: 4 },
  muted: { color: 'var(--muted)' },
};

function Row({ t, preview }: { t: Tok; preview: (val: string) => ReactNode }) {
  const val = useVal(t);
  return (
    <tr>
      <td style={S.td}>{preview(val)}</td>
      <td style={S.td}>
        <code style={S.code}>{t.name}</code>
      </td>
      <td style={S.td}>{t.v ? <code style={S.code}>{t.v}</code> : <span style={S.muted}>—</span>}</td>
      <td style={{ ...S.td, fontVariantNumeric: 'tabular-nums' }}>{val}</td>
      <td style={S.td}>
        {t.role}
        {t.note && <div style={{ ...S.muted, marginTop: 2 }}>{t.note}</div>}
      </td>
    </tr>
  );
}

function Table({ items, preview, first = 'Podgląd' }: { items: Tok[]; preview: (val: string) => ReactNode; first?: string }) {
  return (
    <table style={S.table}>
      <thead>
        <tr>
          <th style={S.th}>{first}</th>
          <th style={S.th}>Token</th>
          <th style={S.th}>Zmienna dziś</th>
          <th style={S.th}>Wartość</th>
          <th style={S.th}>Rola</th>
        </tr>
      </thead>
      <tbody>
        {items.map((t) => (
          <Row key={t.name} t={t} preview={preview} />
        ))}
      </tbody>
    </table>
  );
}

export const ColorTable = ({ items }: { items: Tok[] }) => (
  <Table
    items={items}
    preview={(v) => <span style={{ display: 'inline-block', width: 40, height: 28, borderRadius: 6, background: v, boxShadow: 'inset 0 0 0 1px var(--sb-line)' }} />}
  />
);

export const TextTable = ({ items }: { items: Tok[] }) => (
  <Table items={items} first="Próbka" preview={(v) => <span style={{ color: v, fontWeight: 500, fontSize: 15 }}>1 234,56 PLN</span>} />
);

export const SpaceTable = ({ items }: { items: Tok[] }) => (
  <Table items={items} preview={(v) => <span style={{ display: 'inline-block', height: 12, width: v, background: 'var(--ink)', borderRadius: 2 }} />} />
);

export const RadiusTable = ({ items }: { items: Tok[] }) => (
  <Table items={items} preview={(v) => <span style={{ display: 'inline-block', width: 56, height: 36, background: 'var(--card-bg)', borderRadius: v, boxShadow: 'inset 0 0 0 1px var(--sb-line)' }} />} />
);

export const ShadowTable = ({ items }: { items: Tok[] }) => (
  <Table
    items={items}
    preview={(v) => (
      <span style={{ display: 'inline-flex', width: 88, height: 44, background: 'var(--card-bg)', borderRadius: 12, boxShadow: v, margin: 6 }} />
    )}
  />
);

export type FontTok = { name: string; size: number; weight: 400 | 500; lh: string; tracking?: string; role: string; sample?: string };

export const TypeScale = ({ items }: { items: FontTok[] }) => (
  <table style={S.table}>
    <thead>
      <tr>
        <th style={S.th}>Próbka</th>
        <th style={S.th}>Token</th>
        <th style={S.th}>Rozmiar / waga / interlinia</th>
        <th style={S.th}>Rola</th>
      </tr>
    </thead>
    <tbody>
      {items.map((f) => (
        <tr key={f.name}>
          <td style={{ ...S.td, fontSize: f.size, fontWeight: f.weight, lineHeight: f.lh, letterSpacing: f.tracking, whiteSpace: 'nowrap', fontVariantNumeric: 'tabular-nums' }}>
            {f.sample ?? 'Obligacje 1 792 922'}
          </td>
          <td style={S.td}>
            <code style={S.code}>{f.name}</code>
          </td>
          <td style={{ ...S.td, whiteSpace: 'nowrap' }}>
            {f.size} px · {f.weight} · {f.lh}
            {f.tracking ? ` · ${f.tracking}` : ''}
          </td>
          <td style={S.td}>{f.role}</td>
        </tr>
      ))}
    </tbody>
  </table>
);

/* „Tak / Nie” do strony Zasady */
export const DoDont = ({ ok, children, note }: { ok: boolean; children: ReactNode; note: string }) => (
  <div style={{ border: `1px solid ${ok ? 'var(--c-corp-soft)' : 'var(--sb-neg-line)'}`, borderRadius: 12, overflow: 'hidden', background: 'var(--card-bg)' }}>
    {/* Unstyled: przyklady bez stylow strony dokumentacji, tak jak w aplikacji */}
    <Unstyled>
      <div style={{ padding: 20, background: 'var(--screen-bg)', minHeight: 72, display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap', fontSize: 13 }}>{children}</div>
    </Unstyled>
    <div style={{ padding: '10px 14px', fontSize: 13, color: ok ? 'var(--c-corp)' : 'var(--sb-neg)', borderTop: `1px solid ${ok ? 'var(--c-corp-soft)' : 'var(--sb-neg-line)'}` }}>
      <strong style={{ fontWeight: 500 }}>{ok ? 'Tak' : 'Nie'}</strong> — {note}
    </div>
  </div>
);

export const Pair = ({ children }: { children: ReactNode }) => (
  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, margin: '12px 0 32px' }}>{children}</div>
);
