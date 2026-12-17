/* Formatowanie kwot w polach: 1234.5 -> "1 234,50" i z powrotem. */
export const zl = (v: number) => {
  const r = Math.round(Math.abs(v) * 100);
  const int = String(Math.floor(r / 100)).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
  return `${v < 0 ? '−' : ''}${int},${String(r % 100).padStart(2, '0')}`;
};
export const parseZl = (t: string) => {
  const v = parseFloat(t.replace(/\s/g, '').replace(',', '.'));
  return Number.isFinite(v) ? v : 0;
};
