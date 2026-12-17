/* Przyklady ruchu do strony Tokeny/Ruch — na prawdziwych komponentach
   i tokenach (--ease), z przyciskiem „Odtwórz” tam, gdzie animacja jest jednorazowa. */
import { useState, type ReactNode } from 'react';
import { Unstyled } from '@storybook/blocks';
import { Amount, Pills } from '../../src/components/ui';
import { DropdownV10 } from '../../src/components/DropdownV10';

function Box({ title, note, children, onReplay }: { title: string; note: string; children: ReactNode; onReplay?: () => void }) {
  return (
    <Unstyled>
      <div className="sbMotion">
        <div className="sbMotion__head">
          <div>
            <div className="sbMotion__title">{title}</div>
            <div className="sbMotion__note">{note}</div>
          </div>
          {onReplay && (
            <button type="button" className="btn" onClick={onReplay}>
              Odtwórz
            </button>
          )}
        </div>
        <div className="sbMotion__stage">{children}</div>
      </div>
    </Unstyled>
  );
}

/* Krzywe obok siebie: ta sama droga i czas, rozna krzywa */
export function KrzyweDemo() {
  const [k, setK] = useState(0);
  const rows: [string, string, string][] = [
    ['ease.out', 'var(--ease)', 'nasza krzywa — szybki start, miękkie wyhamowanie'],
    ['linear', 'linear', 'mechanicznie, bez wyhamowania'],
    ['ease-in', 'cubic-bezier(0.4, 0, 1, 1)', 'wolny start — interfejs wydaje się ospały'],
  ];
  return (
    <Box title="Krzywa" note="Ta sama droga i ten sam czas (0,6 s, spowolnione do porównania). Używamy wyłącznie ease.out." onReplay={() => setK((x) => x + 1)}>
      <div className="sbMotion__rows">
        {rows.map(([n, e, d]) => (
          <div className="sbMotion__row" key={n}>
            <span className="sbMotion__label">
              <code>{n}</code>
              <em>{d}</em>
            </span>
            <span className="sbMotion__track">
              <i key={k} className="sbMotion__dot sbMotion__dot--run" style={{ animationTimingFunction: e }} />
            </span>
          </div>
        ))}
      </div>
    </Box>
  );
}

/* Czasy: fast / base / slow na tym samym ruchu */
export function CzasyDemo() {
  const [on, setOn] = useState(false);
  const rows: [string, string, string][] = [
    ['duration.fast', '0.14s', 'ikony, nawigacja, okruszki'],
    ['duration.base', '0.18s', 'przyciski, legenda, segmenty, mozaika'],
    ['duration.slow', '0.26s', 'nagłówek aplikacji przy przewijaniu'],
  ];
  return (
    <Box title="Czasy" note="Kliknij „Odtwórz” — różnice są celowo małe: interfejs ma reagować, nie się animować." onReplay={() => setOn((x) => !x)}>
      <div className="sbMotion__rows">
        {rows.map(([n, t, d]) => (
          <div className="sbMotion__row" key={n}>
            <span className="sbMotion__label">
              <code>{n}</code>
              <em>
                {t.replace('.', ',')} · {d}
              </em>
            </span>
            <span className="sbMotion__track">
              <i className="sbMotion__dot" style={{ transform: on ? 'translateX(calc(100cqw - 28px))' : 'none', transition: `transform ${t} var(--ease)` }} />
            </span>
          </div>
        ))}
      </div>
    </Box>
  );
}

/* Hover i nacisniecie przycisku — prawdziwe klasy .btn */
export function PrzyciskDemo() {
  return (
    <Box title="Przycisk: hover i naciśnięcie" note="Najedź kursorem. Tło przycisku zmienia się w 0,12 s — najkrótszy czas w systemie, bo przycisk ma reagować natychmiast.">
      <div style={{ display: 'flex', gap: 8 }}>
        <button type="button" className="btn btn--primary">
          Wpłać
        </button>
        <button type="button" className="btn">
          Pełna tabela
        </button>
      </div>
    </Box>
  );
}

/* Przelacznik — aktywny segment przesuwa sie zamiast przeskakiwac */
export function PillsDemo() {
  const [v, setV] = useState('Łącznie');
  return (
    <Box title="Przełącznik: zmiana segmentu" note="Kliknij opcję. Tło, cień i kolor tekstu przechodzą w duration.base (0,18 s, ease.out) — bez przesuwania wskaźnika.">
      <Pills items={['Łącznie', 'PLN', 'EUR', 'USD']} value={v} onChange={setV} />
    </Box>
  );
}

/* Menu — wejscie z lekkim przesunieciem i przezroczystoscia */
export function MenuDemo() {
  const [v, setV] = useState('Wszystkie');
  return (
    <Box title="Menu: wejście" note="Otwórz listę. Menu pojawia się 8 px pod przyciskiem: fade z przesunięciem o 4 px w dół, 0,16 s, bez skalowania panelu.">
      <div style={{ minHeight: 210 }}>
        <DropdownV10 label="Typ" options={['Wszystkie', 'Wypłata odsetek', 'Zakup', 'Wykup']} value={v} onChange={setV} />
      </div>
    </Box>
  );
}

/* Kwota — cyfry przewijaja sie przy zmianie wartosci */
export function KwotaDemo() {
  const kwoty = ['4 218 640', '4 231 905', '3 987 112', '4 218 640'];
  const [i, setI] = useState(0);
  return (
    <Box title="Kwota: przewijane cyfry" note="Kliknij „Odtwórz”. Przy zmianie waluty lub okresu nowe cyfry wjeżdżają w pionie (0,32 s, ease.out)." onReplay={() => setI((x) => (x + 1) % kwoty.length)}>
      <Amount int={kwoty[i]} dec=",00 PLN" />
    </Box>
  );
}

/* Wykres — linia rysuje sie od lewej przy zmianie okresu */
export function WykresDemo() {
  const [k, setK] = useState(0);
  const pts = [8, 14, 11, 19, 17, 25, 22, 31, 28, 36, 34, 42, 40, 47];
  const W = 560;
  const H = 120;
  const d = pts.map((p, i) => `${i ? 'L' : 'M'}${((i / (pts.length - 1)) * W).toFixed(1)},${(H - (p / 50) * H).toFixed(1)}`).join('');
  return (
    <Box title="Wykres: odsłonięcie linii" note="Po zmianie okresu linia odsłania się od lewej (0,7 s, ease.out). Osie i siatka stoją w miejscu." onReplay={() => setK((x) => x + 1)}>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ display: 'block', maxWidth: '100%' }}>
        <line x1="0" x2={W} y1={H - 1} y2={H - 1} className="amChart2__grid" />
        <g key={k} className="amChart2__lines">
          <path d={d} className="sbMotion__line" />
        </g>
      </svg>
    </Box>
  );
}
