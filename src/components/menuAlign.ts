import { useLayoutEffect, type RefObject } from 'react';

/* Menu rozwijane (.acctFilter__menu) zostaje przy swoim przycisku: domyslne
   wyrownanie z CSS (do lewej albo prawej krawedzi przycisku), a gdy menu nie
   miesci sie w oknie, przerzucamy je na druga krawedz przycisku. */
export function useMenuAlign(ref: RefObject<HTMLElement | null>, open: boolean) {
  useLayoutEffect(() => {
    if (!open) return;
    const menu = ref.current?.querySelector<HTMLElement>(':scope > .acctFilter__menu');
    if (!menu) return;
    menu.style.left = '';
    menu.style.right = '';
    const r = menu.getBoundingClientRect();
    const M = 8;
    if (r.left < M) {
      menu.style.left = '0';
      menu.style.right = 'auto';
    } else if (r.right > window.innerWidth - M) {
      menu.style.right = '0';
      menu.style.left = 'auto';
    }
  }, [ref, open]);
}
