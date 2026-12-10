/* Baseline fixture generator (bundled + run by scripts/gen-baseline.mjs).
 *
 * Fixtures:
 *   tunings     — full TUNINGS data as-is (array order is meaningful: this is
 *                 the pre-flip convention the step-5 flip must exactly reverse)
 *   fretMatrix  — per tuning, [string][fret 0..FRETS] pitch data
 *   computeDots — every CHORD_TYPES voicing x 12 roots, full dot output
 */
import { TUNINGS, FRETS, NOTES_EN } from '../src/core/theory.js';
import { CHORD_TYPES, CHORD_OPEN, CHORD_MIDI, computeDots } from '../src/core/chords.js';

export function generateBaseline() {
  const out: any = {
    _note: 'Pre-flip baseline captured at step 4. Do not regenerate casually: '
      + 'step 5 (low-to-high flip) must keep computeDots and fret pitches identical.',
    tunings: {} as Record<string, unknown>,
    fretMatrix: {} as Record<string, unknown>,
    computeDots: {} as Record<string, unknown>,
    chordOpen: CHORD_OPEN,
    chordMidi: CHORD_MIDI,
  };

  for (const [key, tn] of Object.entries(TUNINGS)) {
    out.tunings[key] = {
      strings: tn.strings,
      notes: tn.notes,
      labels: tn.labels,
      midiBase: tn.midiBase,
    };
    const matrix: any[][] = [];
    tn.notes.forEach((openPc: number, si: number) => {
      const row: any[] = [];
      for (let f = 0; f <= FRETS; f++) {
        row.push({ pc: (openPc + f) % 12, name: NOTES_EN[(openPc + f) % 12], midi: tn.midiBase[si] + f });
      }
      matrix.push(row);
    });
    out.fretMatrix[key] = matrix;
  }

  for (const ct of CHORD_TYPES) {
    out.computeDots[ct.id] = ct.voicings.map((v: any, vi: number) => {
      const roots: Record<string, any> = {};
      for (let rootPc = 0; rootPc < 12; rootPc++) {
        roots[String(rootPc)] = computeDots(v, rootPc);
      }
      return { voicingIndex: vi, rootStr: v.rootStr, label: v.label, roots };
    });
  }

  return out;
}