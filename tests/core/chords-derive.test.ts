import { describe, it, expect } from 'vitest';
import * as fc from 'fast-check';
import { TUNINGS } from '../../src/core/theory.js';
import { CHORD_NOTES, CHORD_TYPES, deriveVoicings, chordVoicings, chordField } from '../../src/core/chords.js';
import baseline from '../fixtures/baseline.json';

/**
 * Chord library tests (post-rewrite, step 6): the library is now
 * tuning-driven with auto-derived voicings. Tests verify the derivation
 * engine's invariants rather than frozen hand-authored shapes.
 */

const tuningKeys = Object.keys(TUNINGS);

describe('CHORD_TYPES', () => {
  it('keeps the same 12 chord type ids as the pre-rewrite library', () => {
    const ids = CHORD_TYPES.map(c => c.id).sort();
    expect(ids).toEqual(Object.keys(baseline.computeDots).sort());
  });

  it('every spec has intervals starting at 0 and degrees parallel to intervals', () => {
    for (const ct of CHORD_TYPES) {
      expect(ct.intervals[0], ct.id).toBe(0);
      expect(ct.degrees.length, ct.id).toBe(ct.intervals.length);
      expect(ct.degrees[0], ct.id).toBe('R');
    }
  });

  it('chordField falls back to en then to a sensible default', () => {
    const ct = CHORD_TYPES[0];
    expect(chordField(ct, 'name', 'it')).toBe(ct.it.name);
    expect(chordField(ct, 'name', 'en')).toBe(ct.en.name);
    expect(chordField(ct, 'name', 'de')).toBe(ct.en.name);
  });
});

describe('deriveVoicings invariants', () => {
  for (const key of tuningKeys) {
    const tn = TUNINGS[key] as any;
    it(`every chord type derives ≥1 voicing on ${key}`, () => {
      for (const ct of CHORD_TYPES) {
        const vs = deriveVoicings(tn, ct);
        expect(vs.length, `${ct.id} on ${key}`).toBeGreaterThanOrEqual(1);
        expect(vs.length).toBeLessThanOrEqual(3);
      }
    });
  }

  it('derived dots are internally consistent (pitch class, note name, midi)', () => {
    fc.assert(
      fc.property(
        fc.constantFrom(...tuningKeys),
        fc.constantFrom(...CHORD_TYPES.map(c => c.id)),
        (key, ctId) => {
          const tn = TUNINGS[key] as any;
          const ct = CHORD_TYPES.find(c => c.id === ctId)!;
          for (const v of deriveVoicings(tn, ct)) {
            expect(v.dots.length).toBe(ct.intervals.length);
            const rootDot = v.dots.find(d => d.isRoot);
            expect(rootDot).toBeDefined();
            // i dot restano ordinati per indice di corda crescente
            for (let i = 1; i < v.dots.length; i++) {
              expect(v.dots[i].strIdx).toBeGreaterThan(v.dots[i - 1].strIdx);
            }
            for (let i = 0; i < v.dots.length; i++) {
              const d = v.dots[i];
              expect(d.strIdx).toBeGreaterThanOrEqual(0);
              expect(d.strIdx).toBeLessThan(tn.strings);
              expect(d.fret).toBeGreaterThanOrEqual(0);
              expect(d.fret).toBeLessThanOrEqual(15);
              // l'intervallo si verifica via dot.deg, non via l'indice del dot
              const degIdx = ct.degrees.indexOf(d.deg);
              expect(degIdx, d.deg).toBeGreaterThanOrEqual(0);
              const need = (tn.notes[d.strIdx] + d.fret) % 12;
              const rootPc = (tn.notes[rootDot!.strIdx] + rootDot!.fret) % 12;
              expect(need).toBe((rootPc + ct.intervals[degIdx]) % 12);
              expect(d.noteName).toBe(CHORD_NOTES[need]);
              expect(d.midi).toBe(tn.midiBase[d.strIdx] + d.fret);
            }
          }
        },
      ),
    );
  });

  it('voicings are compact: fret span ≤ 4 (SVG window adapts); pitch span ≤ 26 whenever any compact form exists', () => {
    for (const key of tuningKeys) {
      const tn = TUNINGS[key] as any;
      for (const ct of CHORD_TYPES) {
        const vs = deriveVoicings(tn, ct);
        const spans = vs.map(v => {
          const midis = v.dots.map(d => d.midi);
          return Math.max(...midis) - Math.min(...midis);
        });
        for (const v of vs) {
          const frets = v.dots.map(d => d.fret);
          expect(Math.max(...frets) - Math.min(...frets)).toBeLessThanOrEqual(4);
        }
        // Invariante del fallback: o tutte le forme sono compatte (≤26 st),
        // o nessuna lo è (accordature a quinte: non esiste forma compatta).
        const anyCompact = spans.some(s => s <= 26);
        const allCompact = spans.every(s => s <= 26);
        expect(anyCompact).toBe(allCompact);
      }
    }
  });

  it('prefers compact shapes on fifth-tunings (nstd-6 power5 root C is C2+G2, not C2+G4)', () => {
    const tn = TUNINGS['nstd-6'] as any;
    const ct = CHORD_TYPES.find(c => c.id === 'power5')!;
    const [first] = deriveVoicings(tn, ct);
    const midis = first.dots.map(d => d.midi);
    expect(Math.max(...midis) - Math.min(...midis)).toBeLessThanOrEqual(12);
  });

  it('labels use the tuning labels of the root string', () => {
    for (const key of tuningKeys) {
      const tn = TUNINGS[key] as any;
      for (const ct of CHORD_TYPES) {
        for (const v of deriveVoicings(tn, ct)) {
          const root = v.dots.find(d => d.isRoot)!;
          expect(v.rootLabel).toBe(tn.labels[root.strIdx]);
        }
      }
    }
  });
});

describe('chordVoicings root transposition', () => {
  it('transposed voicings keep the shape and land on the requested root', () => {
    fc.assert(
      fc.property(
        fc.constantFrom(...tuningKeys),
        fc.constantFrom(...CHORD_TYPES.map(c => c.id)),
        fc.integer({ min: 0, max: 11 }),
        (key, ctId, rootPc) => {
          const tn = TUNINGS[key] as any;
          const ct = CHORD_TYPES.find(c => c.id === ctId)!;
          for (const v of chordVoicings(key, ct, rootPc)) {
            const rootDot = v.dots.find(d => d.isRoot);
            expect(rootDot).toBeDefined();
            expect((tn.notes[rootDot!.strIdx] + rootDot!.fret) % 12).toBe(rootPc);
            for (const d of v.dots) {
              expect(d.fret).toBeGreaterThanOrEqual(0);
              expect(d.fret).toBeLessThanOrEqual(15);
              expect(d.noteName).toBe(CHORD_NOTES[(tn.notes[d.strIdx] + d.fret) % 12]);
              expect(d.midi).toBe(tn.midiBase[d.strIdx] + d.fret);
            }
          }
        },
      ),
    );
  });

  it('returns [] for an unknown tuning', () => {
    const ct = CHORD_TYPES[0];
    expect(chordVoicings('nope-4', ct, 0)).toEqual([]);
  });

  it('regression: viola-4 C major derives C3–G3–E4 (strings 0/1/2, frets 0/0/2, open root)', () => {
    const major = CHORD_TYPES.find(c => c.id === 'major')!;
    const vs = chordVoicings('viola-4', major, 0);
    const found = vs.find(v =>
      v.dots.length === 3
      && v.dots.every(d => d.strIdx <= 2)
      && v.dots[0].strIdx === 0 && v.dots[0].fret === 0 && v.dots[0].midi === 48
      && v.dots[1].strIdx === 1 && v.dots[1].fret === 0 && v.dots[1].midi === 55
      && v.dots[2].strIdx === 2 && v.dots[2].fret === 2 && v.dots[2].midi === 64,
    );
    expect(found, JSON.stringify(vs)).toBeDefined();
    expect(found!.dots.map(d => d.deg)).toEqual(['R', '5', '3']);
  });
});
