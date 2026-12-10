import { describe, it, expect } from 'vitest';
import { TUNINGS } from '../../src/core/theory.js';
import baseline from '../fixtures/baseline.json';

/**
 * Step-5 flip verification: the live TUNINGS must be the EXACT reverse of
 * the pre-flip baseline (low→high instead of high→low), for notes, labels
 * and midiBase alike. This proves the flip is a pure re-ordering with no
 * dropped or altered entries.
 */
describe('low→high flip is an exact reversal of the pre-flip baseline', () => {
  for (const [key, bl] of Object.entries(baseline.tunings) as [string, any][]) {
    it(`${key}`, () => {
      const tn = (TUNINGS as any)[key];
      expect(tn, `tuning ${key} missing`).toBeDefined();
      expect(tn.strings).toBe(bl.strings);
      expect([...tn.notes].reverse()).toEqual(bl.notes);
      expect([...tn.labels].reverse()).toEqual(bl.labels);
      expect([...tn.midiBase].reverse()).toEqual(bl.midiBase);
    });
  }

  it('index 0 is now the lowest string for every tuning', () => {
    for (const tn of Object.values(TUNINGS) as any[]) {
      for (let i = 1; i < tn.midiBase.length; i++) {
        expect(tn.midiBase[i]).toBeGreaterThan(tn.midiBase[i - 1]);
      }
    }
  });
});