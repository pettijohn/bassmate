import { describe, it, expect } from 'vitest';
import { CHORD_TYPES, CHORD_OPEN, CHORD_MIDI, computeDots } from '../../src/core/chords.js';
import baseline from '../fixtures/baseline.json';

/**
 * Golden snapshots: every chord voicing x every root must produce EXACTLY
 * the dots recorded in the pre-refactor baseline. This is the proof that the
 * TS migration and the low→high flip are behaviorally neutral.
 */
describe('computeDots golden baseline', () => {
  it('chord open strings and midi bases are unchanged', () => {
    expect(CHORD_OPEN).toEqual(baseline.chordOpen);
    expect(CHORD_MIDI).toEqual(baseline.chordMidi);
  });

  it('covers every chord type in the library', () => {
    const ids = CHORD_TYPES.map(c => c.id).sort();
    expect(ids).toEqual(Object.keys(baseline.computeDots).sort());
  });

  for (const ct of CHORD_TYPES) {
    const bl = (baseline.computeDots as any)[ct.id];
    expect(bl, `baseline missing for ${ct.id}`).toBeDefined();

    it(`chord type: ${ct.id} (${bl.length} voicings)`, () => {
      expect(ct.voicings).toHaveLength(bl.length);
      ct.voicings.forEach((v: any, vi: number) => {
        expect(v.rootStr, `voicing ${vi} rootStr`).toBe(bl[vi].rootStr);
        expect(v.label, `voicing ${vi} label`).toBe(bl[vi].label);
        for (let rootPc = 0; rootPc < 12; rootPc++) {
          const got = computeDots(v, rootPc);
          const want = bl[vi].roots[String(rootPc)];
          expect(got, `${ct.id} voicing ${vi} root ${rootPc} (${v.label})`).toEqual(want);
        }
      });
    });
  }
});