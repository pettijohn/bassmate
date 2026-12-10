import { describe, it, expect } from 'vitest';
import { TUNINGS, NOTES_EN, FRETS } from '../../src/core/theory.js';

/**
 * Tuning-integrity invariants. These guard the low→high flip (step 5):
 * for every tuning, notes/labels/midiBase must stay mutually consistent and
 * describe a real instrument. The direction of the arrays is asserted here
 * loosely (monotonic) so the flip only needs to keep them consistent.
 */
describe('TUNINGS integrity', () => {
  const keys = Object.keys(TUNINGS);

  it('has the expected tunings', () => {
    expect(keys.sort()).toEqual(
      ['bstd-4', 'dropc-4', 'dropd-4', 'eb-4', 'std-4', 'std-5', 'std-6', 'viola-4', 'nstd-6', 'gtr-6'].sort(),
    );
  });

  it('uses standard guitar tuning from low E2 to high E4', () => {
    expect(TUNINGS['gtr-6'].midiBase).toEqual([40, 45, 50, 55, 59, 64]);
  });

  it('assigns an explicit human chord profile to every tuning', () => {
    expect(TUNINGS['gtr-6'].chordProfile).toBe('guitar-standard');
    for (const key of ['std-4', 'eb-4', 'bstd-4', 'std-5', 'std-6'] as const)
      expect(TUNINGS[key].chordProfile).toBe('bass-fourths');
    for (const key of ['dropd-4', 'dropc-4'] as const)
      expect(TUNINGS[key].chordProfile).toBe('bass-drop');
    expect(TUNINGS['viola-4'].chordProfile).toBe('viola-fifths');
    expect(TUNINGS['nstd-6'].chordProfile).toBe('new-standard');
  });

  for (const key of keys) {
    const tn = TUNINGS[key] as any;
    describe(key, () => {
      it('notes/labels/midiBase have equal length = strings', () => {
        expect(tn.notes).toHaveLength(tn.strings);
        expect(tn.labels).toHaveLength(tn.strings);
        expect(tn.midiBase).toHaveLength(tn.strings);
      });

      it('each notes[i] matches labels[i] and midiBase[i] pitch class', () => {
        tn.notes.forEach((pc: number, i: number) => {
          expect(pc).toBe(tn.midiBase[i] % 12);
          // NOTE names come in sharps; labels may use flats — compare pitch class
          const fromLabel = labelToPc(tn.labels[i]);
          expect(fromLabel).toBe(pc);
        });
      });

      it('midiBase is monotonic (a real ordered scale across strings)', () => {
        const asc = tn.midiBase.every((m: number, i: number) => i === 0 || m > tn.midiBase[i - 1]);
        const desc = tn.midiBase.every((m: number, i: number) => i === 0 || m < tn.midiBase[i - 1]);
        expect(asc || desc).toBe(true);
      });

      it('open strings sit within a playable bass range', () => {
        for (const m of tn.midiBase) {
          expect(m).toBeGreaterThanOrEqual(20); // ~A0
          expect(m).toBeLessThanOrEqual(76);   // ~E5
        }
      });
    });
  }
});

function labelToPc(label: string): number {
  const m = label.match(/^([A-G])([#b♯♭])?$/);
  if (!m) throw new Error('unparseable label: ' + label);
  const base: Record<string, number> = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
  let pc = base[m[1]];
  if (m[2] === '#' || m[2] === '♯') pc += 1;
  if (m[2] === 'b' || m[2] === '♭') pc -= 1;
  return ((pc % 12) + 12) % 12;
}

describe('fret matrix (pitch derivation)', () => {
  it('every tuning produces in-range pitch classes across all frets', () => {
    for (const tn of Object.values(TUNINGS) as any[]) {
      tn.notes.forEach((openPc: number) => {
        for (let f = 0; f <= FRETS; f++) {
          const pc = (openPc + f) % 12;
          expect(pc).toBeGreaterThanOrEqual(0);
          expect(pc).toBeLessThanOrEqual(11);
          expect(typeof NOTES_EN[pc]).toBe('string');
        }
      });
    }
  });
});