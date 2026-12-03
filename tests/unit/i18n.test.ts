import { describe, expect, it } from 'vitest';
import { mergeMessages, resolveLocale } from '@/i18n/config';
import en from '../../messages/en.json';
import ml from '../../messages/ml.json';

type Tree = { [k: string]: string | Tree };

function keys(tree: Tree, prefix = ''): string[] {
  return Object.entries(tree).flatMap(([k, v]) =>
    typeof v === 'string' ? [prefix + k] : keys(v, `${prefix}${k}.`),
  );
}

describe('i18n', () => {
  it('falls back to English for unknown locales', () => {
    expect(resolveLocale('ml')).toBe('ml');
    expect(resolveLocale('fr')).toBe('en');
    expect(resolveLocale(undefined)).toBe('en');
  });

  it('fills missing Malayalam strings from English', () => {
    const merged = mergeMessages({ a: { b: 'B', c: 'C' } }, { a: { b: 'ബി' } });
    expect(merged).toEqual({ a: { b: 'ബി', c: 'C' } });
  });

  it('ml.json only uses keys that exist in en.json', () => {
    const enKeys = new Set(keys(en as Tree));
    const stray = keys(ml as Tree).filter((k) => !enKeys.has(k));
    expect(stray).toEqual([]);
  });
});
