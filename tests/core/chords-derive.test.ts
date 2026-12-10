import { describe, it, expect } from 'vitest';
import * as fc from 'fast-check';
import { TUNINGS } from '../../src/core/theory.js';
import { CHORD_NOTES, CHORD_TYPES, deriveVoicings, chordVoicings, chordField } from '../../src/core/chords.js';
import type { DerivedVoicing } from '../../src/core/types.js';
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

  it('covers every root and chord family with human templates on every supported tuning', () => {
    const degreePitch: Record<string, number> = {
      R: 0, '2': 2, '♭3': 3, '3': 4, '4': 5,
      '♭5': 6, '5': 7, '♯5': 8, '♭7': 10, '7': 11, '8': 0,
    };
    for (const key of tuningKeys) {
      const tn = TUNINGS[key] as any;
      for (const ct of CHORD_TYPES) {
        for (let rootPc = 0; rootPc < 12; rootPc++) {
          const vs = chordVoicings(key, ct, rootPc);
          expect(vs.length, `${key} ${ct.id} root ${rootPc}`).toBeGreaterThan(0);
          expect(vs.length).toBeLessThanOrEqual(key === 'viola-4' ? 12 : 6);
          for (const v of vs) {
            expect(v.shapeName).toBeTruthy();
            expect(v.barres).toBeDefined();
            for (const degree of ct.degrees) {
              expect(v.dots.some(d => d.deg === degree), `${key} ${ct.id}: ${degree}`).toBe(true);
            }
            for (const d of v.dots) {
              const actual = (tn.notes[d.strIdx] + d.fret - rootPc + 24) % 12;
              expect(actual, `${key} ${ct.id}: ${d.deg}`).toBe(degreePitch[d.deg]);
            }
          }
        }
      }
    }
  });

  it('uses representative human grips for each non-guitar tuning family', () => {
    const major = CHORD_TYPES.find(c => c.id === 'major')!;
    const fingering = (key: string, rootPc: number) => chordVoicings(key, major, rootPc).map(v => {
      const frets = Array<number | 'x'>((TUNINGS as any)[key].strings).fill('x');
      for (const d of v.dots) frets[d.strIdx] = d.fret;
      return frets.join(' ');
    });

    expect(fingering('std-4', 0)).toContain('x 3 2 0');
    expect(fingering('dropd-4', 2)).toContain('0 0 4 x');
    expect(fingering('viola-4', 0)).toContain('0 0 2 x');
    expect(fingering('nstd-6', 0)).toContain('0 0 2 x x x');
  });

  it('matches all six movable triad inversions from the CGDA reference', () => {
    const expected: Record<string, string[]> = {
      major: [
        '012:0,0,2:R,5,3', '123:0,0,2:R,5,3',
        '012:0,1,1:3,R,5', '123:0,1,1:3,R,5',
        '012:0,2,3:5,3,R', '123:0,2,3:5,3,R',
      ],
      minor: [
        '012:0,0,1:R,5,♭3', '123:0,0,1:R,5,♭3',
        '012:0,2,2:♭3,R,5', '123:0,2,2:♭3,R,5',
        '012:0,1,3:5,♭3,R', '123:0,1,3:5,♭3,R',
      ],
      dim: [
        '012:1,0,2:R,♭5,♭3', '123:1,0,2:R,♭5,♭3',
        '012:0,2,1:♭3,R,♭5', '123:0,2,1:♭3,R,♭5',
        '012:0,2,4:♭5,♭3,R', '123:0,2,4:♭5,♭3,R',
      ],
      aug: [
        '012:0,1,2:R,♯5,3', '123:0,1,2:R,♯5,3',
        '012:0,1,2:3,R,♯5', '123:0,1,2:3,R,♯5',
        '012:0,1,2:♯5,3,R', '123:0,1,2:♯5,3,R',
      ],
    };
    for (const [id, forms] of Object.entries(expected)) {
      const type = CHORD_TYPES.find(chord => chord.id === id)!;
      const actual = [...new Set(chordVoicings('viola-4', type, 0)
        .filter(voicing => voicing.dots.length === 3)
        .map(voicing => {
          const minFret = Math.min(...voicing.dots.map(dot => dot.fret));
          const strings = voicing.dots.map(dot => dot.strIdx).join('');
          const frets = voicing.dots.map(dot => dot.fret - minFret).join(',');
          const degrees = voicing.dots.map(dot => dot.deg).join(',');
          return `${strings}:${frets}:${degrees}`;
        }))]
        .sort();
      expect(actual, id).toEqual([...forms].sort());
    }
  });

  it('matches the four-string movable CGDA forms in the extended reference', () => {
    const expected: Record<string, [number[], string[]]> = {
      'Four-string major root position': [[0,0,2,3], ['R','5','3','R']],
      'Four-string major first inversion': [[0,1,1,3], ['3','R','5','3']],
      'Four-string major second inversion A': [[0,2,3,0], ['5','3','R','3']],
      'Four-string major second inversion B': [[0,2,3,3], ['5','3','R','5']],
      'Four-string minor root position': [[0,0,1,3], ['R','5','♭3','R']],
      'Four-string minor first inversion A': [[0,2,2,3], ['♭3','R','5','♭3']],
      'Four-string minor first inversion B': [[0,2,2,0], ['♭3','R','5','R']],
      'Four-string minor second inversion': [[0,1,3,3], ['5','♭3','R','5']],
      'Four-string major 7 root position': [[0,0,2,2], ['R','5','3','7']],
      'Four-string major 7 first inversion': [[2,3,3,0], ['3','R','5','7']],
      'Four-string minor 7 root position': [[0,0,1,1], ['R','5','♭3','♭7']],
      'Four-string minor 7 first inversion': [[0,0,2,0], ['♭3','♭7','5','R']],
      'Four-string diminished root position': [[1,0,2,4], ['R','♭5','♭3','R']],
      'Four-string diminished first inversion': [[0,2,1,3], ['♭3','R','♭5','♭3']],
      'Four-string diminished second inversion': [[0,2,4,0], ['♭5','♭3','R','♭3']],
      'Four-string augmented root position': [[0,1,2,3], ['R','♯5','3','R']],
      'Four-string augmented first inversion': [[0,1,2,3], ['3','R','♯5','3']],
      'Four-string augmented second inversion': [[0,1,2,3], ['♯5','3','R','♯5']],
      'Four-string dominant 7 root position': [[0,0,2,1], ['R','5','3','♭7']],
      'Four-string dominant 7 first inversion': [[1,0,2,0], ['3','♭7','5','R']],
      'Four-string dominant 7 third inversion': [[1,0,1,1], ['♭7','3','R','5']],
      'Four-string sus4 root position A': [[2,0,0,0], ['R','4','R','5']],
      'Four-string sus4 root position B': [[0,0,3,3], ['R','5','4','R']],
      'Four-string sus4 second inversion': [[2,0,0,3], ['5','R','5','4']],
      'Four-string sus2 root position': [[2,2,2,0], ['R','5','2','5']],
      'Four-string sus2 first inversion': [[2,0,0,3], ['2','5','2','R']],
      'Four-string sus2 second inversion A': [[2,0,0,0], ['5','R','5','2']],
      'Four-string sus2 second inversion B': [[0,0,3,3], ['5','2','R','5']],
    };
    const byName = new Map<string, DerivedVoicing>();
    for (const type of CHORD_TYPES) {
      for (let rootPc = 0; rootPc < 12; rootPc++) {
        for (const voicing of chordVoicings('viola-4', type, rootPc)) {
          if (voicing.dots.length === 4 && !byName.has(voicing.shapeName || ''))
            byName.set(voicing.shapeName || '', voicing);
        }
      }
    }
    for (const [name, [frets, degrees]] of Object.entries(expected)) {
      const voicing = byName.get(name);
      expect(voicing, name).toBeDefined();
      const minFret = Math.min(...voicing!.dots.map(dot => dot.fret));
      expect(voicing!.dots.map(dot => dot.fret - minFret), name).toEqual(frets);
      expect(voicing!.dots.map(dot => dot.deg), name).toEqual(degrees);
    }
  });

  it('uses four valid strings for every referenced CGDA nut chord', () => {
    const expected: Record<string, number[][]> = {
      major: [
        [0,0,2,3], [1,1,3,4], [2,2,4,5], [3,3,5,6], [4,4,6,7], [0,2,3,0],
        [1,3,4,4], [2,0,0,2], [3,1,1,3], [1,2,2,0], [2,3,3,1], [3,4,4,2],
      ],
      minor: [
        [0,0,1,3], [1,1,2,4], [2,2,3,5], [3,3,4,6], [4,4,5,7], [0,1,3,3],
        [1,2,4,4], [2,0,0,1], [3,1,1,2], [0,2,2,0], [1,3,3,1], [2,4,4,2],
      ],
      dom7: [
        [0,0,2,1], [1,1,3,2], [2,2,4,3], [3,3,5,4], [4,4,6,5], [3,2,3,3],
        [4,3,4,4], [5,0,0,2], [0,1,4,3], [1,0,2,0], [2,1,3,1], [3,2,4,2],
      ],
    };
    for (const [id, roots] of Object.entries(expected)) {
      const type = CHORD_TYPES.find(chord => chord.id === id)!;
      roots.forEach((frets, rootPc) => {
        const first = chordVoicings('viola-4', type, rootPc)[0];
        expect(first.shapeName, `${id} root ${rootPc}`).toBe('Nut-position four-string chord');
        expect(first.dots).toHaveLength(4);
        expect(first.dots.map(dot => dot.fret)).toEqual(frets);
      });
    }
    const minor = CHORD_TYPES.find(chord => chord.id === 'minor')!;
    expect(chordVoicings('viola-4', minor, 5)[0].dots.map(dot => dot.fret)).toEqual([0, 1, 3, 3]);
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
