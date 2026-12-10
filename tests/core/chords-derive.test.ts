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

  it('uses the complete CAGED cycle for C major on standard guitar', () => {
    const major = CHORD_TYPES.find(c => c.id === 'major')!;
    const vs = chordVoicings('gtr-6', major, 0);
    const fingering = (v: typeof vs[number]) => {
      const frets = Array<number | 'x'>(6).fill('x');
      for (const d of v.dots) frets[d.strIdx] = d.fret;
      return frets.join(' ');
    };

    expect(vs.map(v => v.shapeName)).toEqual([
      'C shape', 'A shape', 'G shape', 'E shape', 'D shape', 'C shape',
    ]);
    expect(vs.map(fingering)).toEqual([
      'x 3 2 0 1 0',
      'x 3 5 5 5 3',
      '8 7 5 5 5 8',
      '8 10 10 9 8 8',
      'x x 10 12 13 12',
      'x 15 14 12 13 12',
    ]);
    expect(vs[0].barres).toEqual([]); // open C uses three fretting fingers
    expect(vs[3].barres).toContainEqual({ fret: 8, fromStr: 0, toStr: 5 });
  });

  it('uses named human templates for every standard-guitar chord family', () => {
    const tn = TUNINGS['gtr-6'] as any;
    for (const ct of CHORD_TYPES) {
      const vs = chordVoicings('gtr-6', ct, 0);
      expect(vs.length, ct.id).toBeGreaterThan(0);
      expect(vs.length, ct.id).toBeLessThanOrEqual(6);
      for (const v of vs) {
        expect(v.shapeName, ct.id).toBeTruthy();
        expect(v.barres, ct.id).toBeDefined();
        const degreePitch: Record<string, number> = {
          R: 0, '2': 2, '♭3': 3, '3': 4, '4': 5,
          '♭5': 6, '5': 7, '♯5': 8, '♭7': 10, '7': 11, '8': 0,
        };
        const allowed = new Set(ct.intervals.map(interval => interval % 12));
        // Seventh-chord specs are shell voicings for bass; guitar grips also
        // include their conventional perfect fifth.
        if (ct.id === 'dom7' || ct.id === 'maj7' || ct.id === 'min7') allowed.add(7);
        for (const d of v.dots) {
          expect(degreePitch[d.deg], `${ct.id}: ${d.deg}`).toBeDefined();
          expect(allowed.has(degreePitch[d.deg]), `${ct.id}: ${d.deg}`).toBe(true);
          const pitchClass = (tn.notes[d.strIdx] + d.fret) % 12;
          expect(pitchClass).toBe(degreePitch[d.deg]);
        }
      }
    }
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
