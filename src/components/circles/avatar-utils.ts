export const pastels = ['peach', 'blush', 'sky', 'lilac'] as const;
export type Pastel = (typeof pastels)[number];

/** Stable pastel for an id (FNV-1a hash), so a person keeps the same colour everywhere. */
export function pastelFor(id: string): Pastel {
  let h = 0x811c9dc5;
  for (let i = 0; i < id.length; i++) {
    h ^= id.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return pastels[(h >>> 0) % pastels.length]!;
}

/** One or two letters from a first name or display name. Handles Malayalam and other scripts. */
export function initialsFor(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return '?';
  const first = Array.from(parts[0]!)[0] ?? '';
  const second = parts.length > 1 ? (Array.from(parts[parts.length - 1]!)[0] ?? '') : '';
  return (first + second).toLocaleUpperCase();
}

/** Positions for n items evenly spaced on a circle, starting at 12 o'clock, clockwise. */
export function ringPositions(n: number, radius: number): { x: number; y: number }[] {
  return Array.from({ length: n }, (_, i) => {
    const angle = -Math.PI / 2 + (2 * Math.PI * i) / n;
    return {
      x: Math.round(Math.cos(angle) * radius * 100) / 100,
      y: Math.round(Math.sin(angle) * radius * 100) / 100,
    };
  });
}
