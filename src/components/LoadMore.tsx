import { ChevronDown, ChevronUp } from '../icons/Feather';

/* „Załaduj więcej” pod lista lub tabela — pelna szerokosc karty, linia nad przyciskiem,
   tekst muted 13 px (hover: ink). Po rozwinieciu „Zwiń”. Wzorzec: Struktura w Obligacjach. */
export function LoadMore({
  remaining,
  expanded,
  onToggle,
  label,
}: {
  remaining: number;
  expanded: boolean;
  onToggle: () => void;
  /** wlasny tekst zamiast „Załaduj więcej (N)” — np. przy doladowywaniu porcjami */
  label?: string;
}) {
  return (
    <button type="button" className="strMore" aria-expanded={expanded} onClick={onToggle}>
      {expanded ? 'Zwiń' : (label ?? `Załaduj więcej (${remaining})`)}
      {expanded ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
    </button>
  );
}

/** Ile wierszy tabeli widac przed „Załaduj więcej” (Oferta, transakcje na rachunku). */
export const NA_STRONE = 5;
