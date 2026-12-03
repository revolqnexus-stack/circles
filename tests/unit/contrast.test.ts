import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

// Reads the real tokens from globals.css and checks WCAG contrast for the pairs the UI uses.
const css = readFileSync(new URL('../../src/app/globals.css', import.meta.url), 'utf8');

function block(selectorStart: string): Record<string, string> {
  const start = css.indexOf(selectorStart);
  if (start < 0) throw new Error(`selector not found: ${selectorStart}`);
  const body = css.slice(css.indexOf('{', start) + 1, css.indexOf('}', start));
  const vars: Record<string, string> = {};
  for (const m of body.matchAll(/--([a-z0-9-]+):\s*(#[0-9a-f]{6})\s*;/gi)) vars[m[1]!] = m[2]!;
  return vars;
}

const themes = {
  light: block(":root,\n[data-theme='light']"),
  dark: block("[data-theme='dark'] {"),
};

function luminance(hex: string): number {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const v = parseInt(hex.slice(i, i + 2), 16) / 255;
    return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  }) as [number, number, number];
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrast(a: string, b: string): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x) as [number, number];
  return (hi + 0.05) / (lo + 0.05);
}

// [foreground, background, minimum ratio, why]
const pairs: [string, string, number, string][] = [
  ['ink', 'bg', 4.5, 'body text'],
  ['ink', 'surface', 4.5, 'text on cards'],
  ['ink', 'surface-2', 4.5, 'text on tinted cards'],
  ['ink-muted', 'bg', 4.5, 'secondary text'],
  ['ink-muted', 'surface', 4.5, 'secondary text on cards'],
  ['ink-muted', 'surface-2', 4.5, 'secondary text on tinted cards'],
  ['cta-ink', 'cta', 4.5, 'primary button label (16px semibold is not "large" text)'],
  ['bg', 'ink', 4.5, 'selected chip label'],
  ['bad-text', 'bg', 4.5, 'error messages'],
  ['bad-text', 'surface', 4.5, 'error messages on cards'],
  ['ink', 'peach', 4.5, 'avatar initials'],
  ['ink', 'blush', 4.5, 'avatar initials'],
  ['ink', 'sky', 4.5, 'avatar initials'],
  ['ink', 'lilac', 4.5, 'avatar initials'],
  ['focus', 'bg', 3, 'focus ring (non-text)'],
  ['focus', 'surface', 3, 'focus ring on cards (non-text)'],
  ['ink-muted', 'surface', 3, 'input border (non-text)'],
];

describe.each(Object.entries(themes))('%s theme contrast', (_name, vars) => {
  it.each(pairs)('%s on %s >= %s (%s)', (fg, bg, min) => {
    const a = vars[fg];
    const b = vars[bg];
    expect(a, `--${fg} missing`).toBeDefined();
    expect(b, `--${bg} missing`).toBeDefined();
    expect(contrast(a!, b!)).toBeGreaterThanOrEqual(min);
  });
});
