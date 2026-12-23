import { useEffect, useState } from 'react';

/* Telefon = ponizej 768 px (ten sam prog co reguly RWD w CSS). Na telefonie
   wykresy zamiast dymkow z najechania pokazuja wybrany slupek w karcie. */
const Q = '(max-width: 767px)';

export function useTelefon() {
  const [tel, setTel] = useState(() => typeof window !== 'undefined' && window.matchMedia(Q).matches);
  useEffect(() => {
    const m = window.matchMedia(Q);
    const f = () => setTel(m.matches);
    m.addEventListener('change', f);
    return () => m.removeEventListener('change', f);
  }, []);
  return tel;
}
