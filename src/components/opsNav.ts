import { createContext, useContext } from 'react';

/* Przejscie do Historii operacji z linkow „Zobacz wszystkie w Operacjach”
   (obligacje, rachunek). Opcjonalnie z zawezeniem do rachunkow. */
export type OpenOps = (konta?: string[]) => void;
export const OpsNav = createContext<OpenOps | null>(null);
export const useOpsNav = () => useContext(OpsNav);
