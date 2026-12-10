/* =========================================================================
   TYPES —-shared interfaces for the theory/chords core.
   String-order convention (since the step-5 flip): index 0 = LOWEST string,
   last index = highest. All TUNINGS arrays follow this order.
   ========================================================================= */

export type ChordProfile = 'guitar-standard' | 'bass-fourths' | 'bass-drop' | 'viola-fifths' | 'new-standard';

export interface Tuning {
  strings: number;
  /** Human fingering vocabulary used by the chord library. */
  chordProfile?: ChordProfile;
  /** Open-string pitch classes (0-11), low → high. */
  notes: number[];
  /** Display labels (may use flats), low → high. */
  labels: string[];
  /** Open-string MIDI numbers, low → high. */
  midiBase: number[];
  it: string;
  en: string;
  short: string;
}

/** A chord family defined by its interval content (semitones above root). */
export interface ChordSpec {
  id: string;
  symbol: string;
  it: { name: string; desc: string };
  en: { name: string; desc: string };
  genres: string[];
  /** Semitones above the root, root first (e.g. major triad [0, 4, 7]). */
  intervals: number[];
  /** Degree labels parallel to `intervals` (e.g. ['R', '3', '5']). */
  degrees: string[];
}

/** A computed chord position: one dot on the neck. */
export interface ChordDot {
  /** String index in the tuning's low → high order. */
  strIdx: number;
  fret: number;
  deg: string;
  isRoot: boolean;
  noteName: string;
  midi: number;
}

/** A barre drawn across a continuous range of strings. */
export interface ChordBarre {
  fret: number;
  fromStr: number;
  toStr: number;
}

/** A derived voicing: sounding dots plus optional human-fingering metadata. */
export interface DerivedVoicing {
  /** Label of the string that carries the primary root. */
  rootLabel: string;
  dots: ChordDot[];
  /** Instrument-specific shape name, for example "E shape". */
  shapeName?: string;
  /** Explicit barres. An empty array means that the shape has no barre. */
  barres?: ChordBarre[];
}
