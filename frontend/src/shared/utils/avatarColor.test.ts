import { describe, it, expect } from 'vitest';
import { contrastWithWhite, readableAvatarColor } from './avatarColor';

const rgb = (hex: string) =>
  [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16)) as [number, number, number];

describe('readableAvatarColor', () => {
  it('darkens light colours until white text passes AA', () => {
    for (const light of ['#d7a237', '#ec4899', '#06b6d4', '#ffffff']) {
      expect(contrastWithWhite(...rgb(readableAvatarColor(light)))).toBeGreaterThanOrEqual(4.5);
    }
  });

  it('keeps colours that already pass, and falls back on bad input', () => {
    expect(readableAvatarColor('#116E63')).toBe('#116E63');
    expect(readableAvatarColor('not-a-colour')).toBe('#116E63');
    expect(readableAvatarColor(undefined)).toBe('#116E63');
  });
});
