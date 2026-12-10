import { describe, it, expect } from 'vitest';
import { DICT, t } from '../../src/core/i18n.js';

/**
 * i18n parity: every key present in one language must exist in the other,
 * and t() must fall back to English then to the key itself.
 */
describe('i18n dictionary parity', () => {
  const itKeys = Object.keys(DICT.it).sort();
  const enKeys = Object.keys(DICT.en).sort();

  it('IT and EN have identical key sets', () => {
    expect(itKeys).toEqual(enKeys);
  });

  it('no empty translations', () => {
    for (const [lang, dict] of Object.entries(DICT)) {
      for (const [k, v] of Object.entries(dict)) {
        expect(typeof v, `${lang}.${k}`).toBe('string');
        expect((v as string).length, `${lang}.${k}`).toBeGreaterThan(0);
      }
    }
  });

  it('t() returns the current-language string', () => {
    const val = t('studio');
    expect(typeof val).toBe('string');
    expect(val.length).toBeGreaterThan(0);
  });

  it('t() falls back to the key for unknown keys', () => {
    expect(t('definitely_not_a_key' as any)).toBe('definitely_not_a_key');
  });
});