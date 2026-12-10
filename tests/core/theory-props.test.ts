import { describe, it, expect } from 'vitest';
import * as fc from 'fast-check';
import { getScaleSequence, scaleNotes, harmonize, getDeg, NOTES_EN } from '../../src/core/theory.js';

/**
 * Property-based tests for the pure theory functions.
 */
describe('scaleNotes', () => {
  it('always returns the interval count, all valid pitch classes', () => {
    fc.assert(
      fc.property(fc.integer({ min: 0, max: 11 }), fc.constantFrom('major', 'minor', 'blues', 'mixo', 'dorian'), (root, scale) => {
        const notes = scaleNotes(root, scale);
        expect(notes.length).toBeGreaterThan(0);
        for (const pc of notes) {
          expect(pc).toBeGreaterThanOrEqual(0);
          expect(pc).toBeLessThanOrEqual(11);
          expect(Number.isInteger(pc)).toBe(true);
        }
      }),
    );
  });

  it('root is always the first note', () => {
    fc.assert(
      fc.property(fc.integer({ min: 0, max: 11 }), fc.constantFrom('major', 'minor', 'blues'), (root, scale) => {
        expect(scaleNotes(root, scale)[0]).toBe(root % 12);
      }),
    );
  });
});

describe('getScaleSequence', () => {
  it('ascends then descends, total length = 2n - 2 for n > 1', () => {
    fc.assert(
      fc.property(fc.integer({ min: 0, max: 11 }), fc.constantFrom('major', 'minor', 'mixo'), (root, scale) => {
        const seq = getScaleSequence(root, scale);
        const n = scaleNotes(root, scale).length;
        expect(seq.length).toBe(n > 1 ? 2 * n - 2 : n);
        // first half strictly ascending in pitch class (mod 12, wrapping once)
        const first = seq.slice(0, n);
        for (let i = 1; i < first.length; i++) {
          const step = (first[i] - first[i - 1] + 12) % 12;
          expect(step).toBeGreaterThan(0);
        }
      }),
    );
  });
});

describe('harmonize', () => {
  it('returns null for non-7-note scales, 7 diatonic chords otherwise', () => {
    fc.assert(
      fc.property(fc.integer({ min: 0, max: 11 }), (root) => {
        const h7 = harmonize(root, 'major');
        const h6 = harmonize(root, 'blues'); // hexatonic → must be null
        expect(h6).toBeNull();
        expect(h7).not.toBeNull();
        expect(h7!).toHaveLength(7);
        h7!.forEach((chord, i) => {
          expect(chord.name.length).toBeGreaterThan(0);
          // Case encodes quality (minor/dim are lowercase); compare case-insensitively.
          const deg = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII'][i];
          expect(chord.roman.toUpperCase()).toBe(deg);
        });
      }),
    );
  });

  it('every diatonic chord root equals the scale degree pitch class', () => {
    fc.assert(
      fc.property(fc.integer({ min: 0, max: 11 }), fc.constantFrom('major', 'minor', 'dorian', 'mixo'), (root, scale) => {
        const h = harmonize(root, scale);
        if (!h) return;
        const pcs = scaleNotes(root, scale);
        h.forEach((chord, i) => {
          const idxInNotes = pcs.indexOf(chord.rootPc);
          expect(idxInNotes, `degree ${i + 1} root in scale`).toBe(i);
        });
      }),
    );
  });
});

describe('getDeg', () => {
  it('returns a degree label for every scale note, null otherwise', () => {
    fc.assert(
      fc.property(fc.integer({ min: 0, max: 11 }), fc.constantFrom('major', 'minor'), (root, scale) => {
        const notes = scaleNotes(root, scale);
        for (let pc = 0; pc < 12; pc++) {
          const deg = getDeg(pc, root, scale);
          if (notes.includes(pc)) expect((deg as string).length).toBeGreaterThan(0);
          else expect(deg).toBeNull();
        }
      }),
    );
  });
});

describe('NOTES_EN', () => {
  it('has 12 chromatic names', () => {
    expect(NOTES_EN).toHaveLength(12);
    expect(NOTES_EN[0]).toBe('C');
    expect(NOTES_EN[4]).toBe('E');
    expect(NOTES_EN[9]).toBe('A');
  });
});