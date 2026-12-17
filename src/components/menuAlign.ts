import { useLayoutEffect, type RefObject } from 'react';

/* Granice, w ktorych menu musi sie zmiescic: okno przeciete z najblizszym
   przodkiem, ktory przycina zawartosc (overflow hidden/auto/scroll/clip). */
function granice(el: HTMLElement) {
  let left = 0;
  let right = window.innerWidth;
  for (let p = el.parentElement; p && p !== document.body; p = p.parentElement) {
    const o = getComputedStyle(p);
    if (/(hidden|auto|scroll|clip)/.test(o.overflowX)) {
      const r = p.getBoundingClientRect();
      left = Math.max(left, r.left);
      right = Math.min(right, r.right);
    }
  }
  return { left, right };
}

/* Menu rozwijane (.acctFilter__menu) zostaje przy swoim przycisku: domyslne
   wyrownanie z CSS (do lewej albo prawej krawedzi przycisku), a gdy menu nie
   miesci sie w oknie albo w przycinajacym kontenerze, przerzucamy je na druga
   krawedz przycisku. */
export function useMenuAlign(ref: RefObject<HTMLElement | null>, open: boolean) {
  useLayoutEffect(() => {
    if (!open) return;
    const menu = ref.current?.querySelector<HTMLElement>(':scope > .acctFilter__menu');
    if (!menu) return;
    menu.style.left = '';
    menu.style.right = '';
    const r = menu.getBoundingClientRect();
    const g = granice(menu);
    const M = 8;
    if (r.left < g.left + M) {
      menu.style.left = '0';
      menu.style.right = 'auto';
    } else if (r.right > g.right - M) {
      menu.style.right = '0';
      menu.style.left = 'auto';
    }
  }, [ref, open]);
}
