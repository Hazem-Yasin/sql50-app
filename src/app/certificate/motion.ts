export const width = 1200;
export const height = 900;
export const duration = 11_000;

export const clamp = (value: number) => Math.max(0, Math.min(1, value));
export const mix = (a: number, b: number, t: number) => a + (b - a) * t;

export function ease(time: number, start: number, end: number) {
  const t = clamp((time - start) / (end - start));
  return t * t * (3 - 2 * t);
}
