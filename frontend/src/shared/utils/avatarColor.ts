/**
 * Avatar colours come from stored data, and some are light (gold, pink). Darken such a colour just
 * enough for white initials to meet WCAG AA (4.5:1); dark colours are returned unchanged.
 */
const luminance = (r: number, g: number, b: number): number => {
  const lin = (c: number) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
};

export const contrastWithWhite = (r: number, g: number, b: number): number =>
  1.05 / (luminance(r, g, b) + 0.05);

export const readableAvatarColor = (color: string | undefined, fallback = '#116E63'): string => {
  const hex = (color ?? '').trim().replace(/^#/, '');
  if (!/^[0-9a-f]{6}$/i.test(hex)) return fallback;
  let [r, g, b] = [0, 2, 4].map(i => parseInt(hex.slice(i, i + 2), 16)) as [number, number, number];
  if (contrastWithWhite(r, g, b) >= 4.6) return `#${hex}`;
  for (let i = 0; i < 20 && contrastWithWhite(r, g, b) < 4.6; i++) {
    [r, g, b] = [r, g, b].map(c => Math.round(c * 0.92)) as [number, number, number];
  }
  return `#${[r, g, b].map(c => c.toString(16).padStart(2, '0')).join('')}`;
};
