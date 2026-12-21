import { useEffect, useId, useRef, type ReactNode, type Ref, type UIEventHandler } from 'react';
import { X } from '../icons/Feather';

/* Okno na srodku ekranu: przyciemnione tlo, karta z naglowkiem (tytul, podtytul,
   krzyzyk), przewijana tresc i stopka z akcjami (glowna po prawej, opcjonalna
   podpowiedz po lewej). Zamyka sie krzyzykiem, kliknieciem w tlo i klawiszem Esc.
   Na czas otwarcia blokuje przewijanie strony; fokus idzie na krzyzyk i wraca
   do elementu, z ktorego okno otwarto. Klasy .ofModal* (jak dotad w Ofercie i AM). */
export function Modal({
  title,
  sub,
  children,
  hint,
  foot,
  onClose,
  size = 'md',
  bodyClassName = '',
  bodyRef,
  onBodyScroll,
}: {
  title: string;
  sub?: ReactNode;
  children: ReactNode;
  /** tekst po lewej w stopce (np. stan lub podpowiedz) */
  hint?: ReactNode;
  /** przyciski stopki — glowny ostatni */
  foot?: ReactNode;
  onClose: () => void;
  /** md = 640 px (dokumenty), sm = 600 px (formularze zlecen) */
  size?: 'sm' | 'md';
  bodyClassName?: string;
  bodyRef?: Ref<HTMLDivElement>;
  onBodyScroll?: UIEventHandler<HTMLDivElement>;
}) {
  const id = useId();
  const card = useRef<HTMLDivElement>(null);
  const zamknij = useRef(onClose);
  zamknij.current = onClose;

  useEffect(() => {
    const prev = document.activeElement as HTMLElement | null;
    const k = (e: KeyboardEvent) => e.key === 'Escape' && zamknij.current();
    window.addEventListener('keydown', k);
    const o = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const t = window.setTimeout(() => card.current?.querySelector<HTMLElement>('.ofModal__x')?.focus(), 30);
    return () => {
      window.removeEventListener('keydown', k);
      window.clearTimeout(t);
      document.body.style.overflow = o;
      prev?.focus?.();
    };
  }, []);

  return (
    <div className="ofModal" role="dialog" aria-modal="true" aria-labelledby={id} onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className={`ofModal__card ${size === 'sm' ? 'ofModal__card--sm' : ''}`} ref={card}>
        <header className="ofModal__head">
          <div>
            <h2 className="ofModal__title" id={id}>
              {title}
            </h2>
            {sub && <p className="ofModal__sub">{sub}</p>}
          </div>
          <button type="button" className="ofModal__x" aria-label="Zamknij" onClick={onClose}>
            <X size={18} />
          </button>
        </header>
        <div className={`ofModal__body ${bodyClassName}`} ref={bodyRef} onScroll={onBodyScroll}>
          {children}
        </div>
        {(foot || hint) && (
          <footer className="ofModal__foot">
            <span className="ofModal__hint">{hint}</span>
            {foot}
          </footer>
        )}
      </div>
    </div>
  );
}
