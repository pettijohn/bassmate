/* =========================================================================
   TYPES —-shared interfaces for the theory/chords core.
   String-order convention (since the step-5 flip): index 0 = LOWEST string,
   last index = highest. All TUNINGS arrays follow this order.
   ========================================================================= */

export interface Tuning {
  strings: number;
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

/** A derived voicing: dots + the root string's label (UI prefixes it, e.g. "on C"). */
export interface DerivedVoicing {
  rootLabel: string;
  dots: ChordDot[];
}