/* =========================================================================
   CHORDS — libreria accordi tuning-driven.
   Standard guitar uses curated human fingering templates. Other tunings use
   deriveVoicings(), which enumerates compact interval shapes from the active
   tuning (TUNINGS, low→high). chordVoicings() selects the correct strategy.
   ========================================================================= */
import { TUNINGS } from './theory.js';
import type { Tuning, ChordSpec, ChordDot, ChordBarre, DerivedVoicing } from './types.js';

export const CHORD_NOTES = ['C','C#','D','D#','E','F','F#','G','G#','A','A#','B'];

/** Compattezza: span massimo in tasti tra il tasto più alto e quello più
    basso. 4 è il massimo delle forme classiche (es. dim su quartine: 0,-2,-4);
    il diagramma SVG adatta la propria finestra a questo span. */
const MAX_FRET_SPAN = 4;
/** Radice cercata fino a questo tasto (le root gravi su corde basse). */
const MAX_ROOT_FRET = 12;
/** Compattezza preferita in altezza: voicing con span ≤ questo valore in
    semitoni wins quando esistono (es. nstd-6 power5: C2+G2 invece di
    C2+G4). Se per una coppia (accordatura, tipo) NON esiste alcuna forma
    sotto il tetto — inevitabile sulle accordature a quinte — si usa la
    migliore disponibile: la derivazione non deve mai restare vuota. */
const MAX_PITCH_SPAN = 26;
/** Tetto absolute dei tasti per un singolo dot. */
const MAX_FRET = 15;
/** Voicing restituiti per specie (come il vecchio library: 2–3 per tipo). */
const VOICING_LIMIT = 3;

/*
  Tipo accordo: { id, symbol, it/en, genres, intervals, degrees }
  I voicing sono derivati da deriveVoicings(tuning, spec) — vedi sotto.
*/
export const CHORD_TYPES: ChordSpec[] = [
  { id:'power5', symbol:'5',
    it:{ name:'Power 5a', desc:'Solo fondamentale e quinta: l\'accordo del rock e del metal, potente e neutro.' },
    en:{ name:'Power 5th', desc:'Root and fifth only: the rock and metal chord, powerful and neutral.' },
    genres:['rock','metal'],
    intervals:[0, 7], degrees:['R','5'] },
  { id:'octave', symbol:'8va',
    it:{ name:'Ottava', desc:'Fondamentale raddoppiata all\'ottava: il "riff a ottave" di funk e disco.' },
    en:{ name:'Octave', desc:'Root doubled an octave up: the funk and disco octave riff.' },
    genres:['funk','pop'],
    intervals:[0, 12], degrees:['R','8'] },
  { id:'power5oct', symbol:'5+8',
    it:{ name:'Power + Ottava', desc:'Power chord con l\'ottava: corpo pieno per riff potenti.' },
    en:{ name:'Power + Octave', desc:'Power chord plus octave: full body for heavy riffs.' },
    genres:['rock','metal'],
    intervals:[0, 7, 12], degrees:['R','5','8'] },
  { id:'major', symbol:'',
    it:{ name:'Maggiore', desc:'Triade maggiore (R·3·5): suono pieno e luminoso.' },
    en:{ name:'Major', desc:'Major triad (R·3·5): full, bright sound.' },
    genres:['pop','rock','country'],
    intervals:[0, 4, 7], degrees:['R','3','5'] },
  { id:'minor', symbol:'m',
    it:{ name:'Minore', desc:'Triade minore (R·♭3·5): colore scuro e malinconico.' },
    en:{ name:'Minor', desc:'Minor triad (R·♭3·5): dark, melancholic colour.' },
    genres:['pop','rock'],
    intervals:[0, 3, 7], degrees:['R','♭3','5'] },
  { id:'sus2', symbol:'sus2',
    it:{ name:'Sospesa 2', desc:'La 2ª al posto della 3ª: suono aperto e sospeso.' },
    en:{ name:'Suspended 2', desc:'The 2nd replaces the 3rd: open, suspended sound.' },
    genres:['pop','rock'],
    intervals:[0, 2, 7], degrees:['R','2','5'] },
  { id:'sus4', symbol:'sus4',
    it:{ name:'Sospesa 4', desc:'La 4ª al posto della 3ª: tensione che chiede risoluzione.' },
    en:{ name:'Suspended 4', desc:'The 4th replaces the 3rd: tension wanting to resolve.' },
    genres:['pop','rock'],
    intervals:[0, 5, 7], degrees:['R','4','5'] },
  { id:'aug', symbol:'+',
    it:{ name:'Aumentata', desc:'Quinta aumentata (R·3·♯5): colore sospeso e inquieto.' },
    en:{ name:'Augmented', desc:'Raised fifth (R·3·♯5): suspended, restless colour.' },
    genres:['jazz'],
    intervals:[0, 4, 8], degrees:['R','3','♯5'] },
  { id:'dim', symbol:'°',
    it:{ name:'Diminuita', desc:'Terza e quinta abbassate (R·♭3·♭5): tensione drammatica.' },
    en:{ name:'Diminished', desc:'Lowered third and fifth (R·♭3·♭5): dramatic tension.' },
    genres:['jazz','metal'],
    intervals:[0, 3, 6], degrees:['R','♭3','♭5'] },
  { id:'dom7', symbol:'7',
    it:{ name:'Dominante 7', desc:'R·3·♭7: la tensione del blues e del turnaround jazz.' },
    en:{ name:'Dominant 7', desc:'R·3·♭7: the tension of blues and jazz turnarounds.' },
    genres:['blues','jazz','funk'],
    intervals:[0, 4, 10], degrees:['R','3','♭7'] },
  { id:'maj7', symbol:'maj7',
    it:{ name:'Maggiore 7', desc:'R·3·7: morbido ed elegante, suono soul e jazz.' },
    en:{ name:'Major 7', desc:'R·3·7: soft and elegant, soul and jazz sound.' },
    genres:['jazz','funk'],
    intervals:[0, 4, 11], degrees:['R','3','7'] },
  { id:'min7', symbol:'m7',
    it:{ name:'Minore 7', desc:'R·♭3·♭7: l\'accordo del groove, cuore di funk e soul.' },
    en:{ name:'Minor 7', desc:'R·♭3·♭7: the groove chord, heart of funk and soul.' },
    genres:['funk','jazz'],
    intervals:[0, 3, 10], degrees:['R','♭3','♭7'] },
];

/* ---------- Human guitar shapes ---------- */

interface GuitarShapeTemplate {
  name: string;
  rootString: number;
  /** Fret offsets from the primary root fret; null means a muted string. */
  frets: (number | null)[];
  /** Degree labels parallel to frets; null means a muted string. */
  degrees: (string | null)[];
  barres?: { fretOffset: number; fromStr: number; toStr: number }[];
}

const shape = (
  name: string,
  rootString: number,
  frets: (number | null)[],
  degrees: (string | null)[],
  barres: GuitarShapeTemplate['barres'] = [],
): GuitarShapeTemplate => ({ name, rootString, frets, degrees, barres });

/**
 * Standard-guitar vocabulary. These are recognizable open and movable grips,
 * not arbitrary selections of chord tones. Major contains the complete CAGED
 * cycle; the other families use their common open/barre or compact forms.
 */
const GUITAR_SHAPES: Record<string, GuitarShapeTemplate[]> = {
  power5: [
    shape('E-string power shape', 0, [0, 2, null, null, null, null], ['R', '5', null, null, null, null]),
    shape('A-string power shape', 1, [null, 0, 2, null, null, null], [null, 'R', '5', null, null, null]),
    shape('D-string power shape', 2, [null, null, 0, 2, null, null], [null, null, 'R', '5', null, null]),
  ],
  octave: [
    shape('E-string octave shape', 0, [0, null, 2, null, null, null], ['R', null, '8', null, null, null]),
    shape('A-string octave shape', 1, [null, 0, null, 2, null, null], [null, 'R', null, '8', null, null]),
    shape('D-string octave shape', 2, [null, null, 0, null, 3, null], [null, null, 'R', null, '8', null]),
  ],
  power5oct: [
    shape('E-string power shape', 0, [0, 2, 2, null, null, null], ['R', '5', '8', null, null, null]),
    shape('A-string power shape', 1, [null, 0, 2, 2, null, null], [null, 'R', '5', '8', null, null]),
    shape('D-string power shape', 2, [null, null, 0, 2, 3, null], [null, null, 'R', '5', '8', null]),
  ],
  major: [
    shape('C shape', 1, [null, 0, -1, -3, -2, -3], [null, 'R', '3', '5', 'R', '3'], [{ fretOffset: -3, fromStr: 3, toStr: 5 }]),
    shape('A shape', 1, [null, 0, 2, 2, 2, 0], [null, 'R', '5', 'R', '3', '5'], [
      { fretOffset: 0, fromStr: 1, toStr: 5 },
      { fretOffset: 2, fromStr: 2, toStr: 4 },
    ]),
    shape('G shape', 0, [0, -1, -3, -3, -3, 0], ['R', '3', '5', 'R', '3', 'R'], [{ fretOffset: -3, fromStr: 2, toStr: 4 }]),
    shape('E shape', 0, [0, 2, 2, 1, 0, 0], ['R', '5', 'R', '3', '5', 'R'], [{ fretOffset: 0, fromStr: 0, toStr: 5 }]),
    shape('D shape', 2, [null, null, 0, 2, 3, 2], [null, null, 'R', '5', 'R', '3'], [{ fretOffset: 2, fromStr: 3, toStr: 5 }]),
  ],
  minor: [
    shape('E minor shape', 0, [0, 2, 2, 0, 0, 0], ['R', '5', 'R', '♭3', '5', 'R'], [{ fretOffset: 0, fromStr: 0, toStr: 5 }]),
    shape('A minor shape', 1, [null, 0, 2, 2, 1, 0], [null, 'R', '5', 'R', '♭3', '5'], [{ fretOffset: 0, fromStr: 1, toStr: 5 }]),
    shape('D minor shape', 2, [null, null, 0, 2, 3, 1], [null, null, 'R', '5', 'R', '♭3']),
  ],
  sus2: [
    shape('E sus2 shape', 0, [0, 2, 4, 4, 0, 0], ['R', '5', '2', '5', '5', 'R'], [{ fretOffset: 0, fromStr: 0, toStr: 5 }]),
    shape('A sus2 shape', 1, [null, 0, 2, 2, 0, 0], [null, 'R', '5', 'R', '2', '5'], [{ fretOffset: 0, fromStr: 1, toStr: 5 }]),
    shape('D sus2 shape', 2, [null, null, 0, 2, 3, 0], [null, null, 'R', '5', 'R', '2']),
  ],
  sus4: [
    shape('E sus4 shape', 0, [0, 2, 2, 2, 0, 0], ['R', '5', 'R', '4', '5', 'R'], [{ fretOffset: 0, fromStr: 0, toStr: 5 }]),
    shape('A sus4 shape', 1, [null, 0, 2, 2, 3, 0], [null, 'R', '5', 'R', '4', '5'], [{ fretOffset: 0, fromStr: 1, toStr: 5 }]),
    shape('D sus4 shape', 2, [null, null, 0, 2, 3, 3], [null, null, 'R', '5', 'R', '4'], [{ fretOffset: 3, fromStr: 4, toStr: 5 }]),
  ],
  aug: [
    shape('E augmented shape', 0, [0, 3, 2, 1, 1, 0], ['R', '♯5', 'R', '3', '♯5', 'R'], [{ fretOffset: 0, fromStr: 0, toStr: 5 }]),
    shape('A augmented shape', 1, [null, 0, 3, 2, 2, 1], [null, 'R', '♯5', 'R', '3', '♯5']),
  ],
  dim: [
    shape('E diminished shape', 0, [0, 1, 2, 0, null, null], ['R', '♭5', 'R', '♭3', null, null], [{ fretOffset: 0, fromStr: 0, toStr: 3 }]),
    shape('A diminished shape', 1, [null, 0, 1, 2, 1, null], [null, 'R', '♭5', 'R', '♭3', null]),
  ],
  dom7: [
    shape('E7 shape', 0, [0, 2, 0, 1, 0, 0], ['R', '5', '♭7', '3', '5', 'R'], [{ fretOffset: 0, fromStr: 0, toStr: 5 }]),
    shape('A7 shape', 1, [null, 0, 2, 0, 2, 0], [null, 'R', '5', '♭7', '3', '5'], [{ fretOffset: 0, fromStr: 1, toStr: 5 }]),
    shape('D7 shape', 2, [null, null, 0, 2, 1, 2], [null, null, 'R', '5', '♭7', '3']),
  ],
  maj7: [
    shape('Emaj7 shape', 0, [0, 2, 1, 1, 0, 0], ['R', '5', '7', '3', '5', 'R'], [{ fretOffset: 0, fromStr: 0, toStr: 5 }]),
    shape('Amaj7 shape', 1, [null, 0, 2, 1, 2, 0], [null, 'R', '5', '7', '3', '5'], [{ fretOffset: 0, fromStr: 1, toStr: 5 }]),
    shape('Dmaj7 shape', 2, [null, null, 0, 2, 2, 2], [null, null, 'R', '5', '7', '3'], [{ fretOffset: 2, fromStr: 3, toStr: 5 }]),
  ],
  min7: [
    shape('Em7 shape', 0, [0, 2, 0, 0, 0, 0], ['R', '5', '♭7', '♭3', '5', 'R'], [{ fretOffset: 0, fromStr: 0, toStr: 5 }]),
    shape('Am7 shape', 1, [null, 0, 2, 0, 1, 0], [null, 'R', '5', '♭7', '♭3', '5'], [{ fretOffset: 0, fromStr: 1, toStr: 5 }]),
    shape('Dm7 shape', 2, [null, null, 0, 2, 1, 1], [null, null, 'R', '5', '♭7', '♭3'], [{ fretOffset: 1, fromStr: 4, toStr: 5 }]),
  ],
};

const GUITAR_VOICING_LIMIT = 6;

function guitarVoicings(tuning: Tuning, spec: ChordSpec, rootPc: number): DerivedVoicing[] {
  const templates = GUITAR_SHAPES[spec.id] || [];
  const found: { position: number; order: number; voicing: DerivedVoicing }[] = [];
  const seen = new Set<string>();

  templates.forEach((template, order) => {
    for (let rootFret = 0; rootFret <= MAX_FRET; rootFret++) {
      if ((tuning.notes[template.rootString] + rootFret) % 12 !== rootPc) continue;
      const dots: ChordDot[] = [];
      let valid = true;
      for (let strIdx = 0; strIdx < tuning.strings; strIdx++) {
        const offset = template.frets[strIdx];
        const deg = template.degrees[strIdx];
        if (offset === null || deg === null) continue;
        const fret = rootFret + offset;
        if (fret < 0 || fret > MAX_FRET) { valid = false; break; }
        dots.push({
          strIdx,
          fret,
          deg,
          isRoot: deg === 'R',
          noteName: CHORD_NOTES[(tuning.notes[strIdx] + fret) % 12],
          midi: tuning.midiBase[strIdx] + fret,
        });
      }
      if (!valid || dots.length === 0) continue;
      const key = dots.map(d => `${d.strIdx}:${d.fret}`).join(',');
      if (seen.has(key)) continue;
      seen.add(key);
      const barres: ChordBarre[] = (template.barres || [])
        .map(b => ({ fret: rootFret + b.fretOffset, fromStr: b.fromStr, toStr: b.toStr }))
        .filter(b => b.fret > 0 && b.fret <= MAX_FRET);
      found.push({
        position: Math.min(...dots.map(d => d.fret)),
        order,
        voicing: {
          rootLabel: tuning.labels[template.rootString],
          shapeName: template.name,
          barres,
          dots,
        },
      });
    }
  });

  return found
    .sort((a, b) => a.position - b.position || a.order - b.order)
    .slice(0, GUITAR_VOICING_LIMIT)
    .map(item => item.voicing);
}

/* ---------- Derivazione dei voicing ---------- */

/**
 * Deriva i voicing di una specie di accordo su una accordatura.
 *
 * Per ogni corda radice e ogni sottoinsieme di `m` corde (m = numero di
 * intervalli della specie) che includono la radice e stanno sopra di essa in
 * pitch (indici più alti = più acute, convenzione low→high), per ogni tasto
 * radice 0..MAX_ROOT_FRET: la root resta sulla corda più bassa del
 * sottoinsieme; gli intervalli non-root sono distribuiti sulle corde restanti
 * in TUTTE le permutazioni possibili; il tasto di ogni intervallo è la
 * posizione ≤ MAX_FRET più vicina al tasto della root (le forme compatte
 * vivono attorno alla root). Mantiene solo le forme compatte (span ≤
 * MAX_FRET_SPAN e span in semitoni ≤ MAX_PITCH_SPAN, tasti 0..MAX_FRET) e
 * deduplica per (corda radice, forma relativa), preferendo il tasto radice
 * più basso. I dot restano ordinati per indice di corda crescente.
 *
 * Ritorna fino a VOICING_LIMIT voicing con il nome della corda radice,
 * ordinati per corda radice (dalle più basse).
 */
export function deriveVoicings(tuning: Tuning, spec: ChordSpec, limit = VOICING_LIMIT): DerivedVoicing[] {
  const n = tuning.strings;
  const m = spec.intervals.length;
  const found: { score: number; pitchSpan: number; voicing: DerivedVoicing }[] = [];
  const seen = new Set<string>();

  for (let rootStr = 0; rootStr + m - 1 < n; rootStr++) {
    // tutti i sottoinsiemi di m corde con min = rootStr, ordinate per pitch
    for (const strSet of stringSubsets(n, rootStr, m)) {
      // la root resta sulla corda più bassa del sottoinsieme; le corde
      // restanti ricevono gli intervalli non-root in ogni permutazione
      for (const perm of intervalPermutations(m - 1)) {
        const intervalAt = [0, ...perm]; // intervalAt[k] = indice dell'intervallo sulla k-esima corda
        for (let rootFret = 0; rootFret <= MAX_ROOT_FRET; rootFret++) {
          const rootPc = (tuning.notes[rootStr] + rootFret) % 12;
          const dots: ChordDot[] = [];
          let ok = true;
          for (let k = 0; k < m; k++) {
            const s = strSet[k];
            const iv = intervalAt[k];
            const need = (rootPc + spec.intervals[iv]) % 12;
            // fra i tasti che realizza l'intervallo su questa corda, scegli quello
            // più vicino al tasto della root (le forme compatte del basso vivono
            // attorno alla root); a parità, il tasto più basso.
            let fret = -1;
            for (let f = 0; f <= MAX_FRET; f++) {
              if ((tuning.notes[s] + f) % 12 !== need) continue;
              if (fret < 0 || Math.abs(f - rootFret) < Math.abs(fret - rootFret)) fret = f;
            }
            if (fret < 0) { ok = false; break; }
            dots.push({
              strIdx: s,
              fret,
              deg: spec.degrees[iv],
              isRoot: iv === 0,
              noteName: '', midi: 0,
            });
          }
          if (!ok) continue;
          // la root è il primo intervallo sulla prima corda del sottoinsieme
          if (dots[0].strIdx !== rootStr || !dots[0].isRoot) continue;
          const frets = dots.map(d => d.fret);
          const fretSpan = Math.max(...frets) - Math.min(...frets);
          if (fretSpan > MAX_FRET_SPAN) continue;
          // compattezza in altezza: le forme vicine al manico vincono gli
          // equilibri (es. su nstd-6 preferisce C2+G2 a C2+G4)
          const midis = dots.map(d => tuning.midiBase[d.strIdx] + d.fret);
          const pitchSpan = Math.max(...midis) - Math.min(...midis);
          // dedup per (corda radice, forma relativa): il tasto radice più basso wins
          const shape = dots.map(d => `${d.strIdx - rootStr}:${d.fret - rootFret}`).join(',');
          const key = `${rootStr}|${shape}`;
          if (seen.has(key)) continue;
          seen.add(key);
          const score = rootStr * 1000000 + rootFret * 10000 + fretSpan * 100 + pitchSpan;
          found.push({ score, pitchSpan, voicing: complete(voicingFrom(dots, tuning.labels[rootStr]), tuning) });
        }
      }
    }
  }

  // Preferisci le forme compatte in altezza; se nessuna esiste sotto il
  // tetto (accordature a quinte), ripiega sulle migliori disponibili.
  const compact = found.filter(f => f.pitchSpan <= MAX_PITCH_SPAN);
  const pool = compact.length > 0 ? compact : found;
  pool.sort((a, b) => a.score - b.score);
  const out: DerivedVoicing[] = [];
  for (const f of pool) {
    if (out.length >= limit) break;
    out.push(f.voicing);
  }
  return out;
}

/** Sottoinsiemi di m indici in [0, n-1] con minimo fisso a `min`, in ordine. */
function stringSubsets(n: number, min: number, m: number): number[][] {
  const out: number[][] = [];
  const rest = [];
  for (let s = min + 1; s < n; s++) rest.push(s);
  const comb = (start: number, chosen: number[]) => {
    if (chosen.length === m - 1) { out.push([min, ...chosen]); return; }
    for (let i = start; i < n; i++) comb(i + 1, [...chosen, i]);
  };
  comb(min + 1, []);
  return out;
}

/** Tutte le permutazioni di [1, ..., count] (backtracking ricorsivo con swap). */
function intervalPermutations(count: number): number[][] {
  if (count <= 0) return [[]];
  const out: number[][] = [];
  const arr = Array.from({ length: count }, (_, i) => i + 1);
  const permute = (k: number) => {
    if (k === count) { out.push([...arr]); return; }
    for (let i = k; i < count; i++) {
      [arr[k], arr[i]] = [arr[i], arr[k]];
      permute(k + 1);
      [arr[k], arr[i]] = [arr[i], arr[k]];
    }
  };
  permute(0);
  return out;
}

function voicingFrom(dots: ChordDot[], rootLabel: string): DerivedVoicing {
  return { rootLabel, dots };
}

/** Completa note/midi risolvendo i dati mancanti rispetto alla tuning. */
function complete(v: DerivedVoicing, tuning: Tuning): DerivedVoicing {
  return {
    ...v,
    dots: v.dots.map(d => ({
      ...d,
      noteName: CHORD_NOTES[(tuning.notes[d.strIdx] + d.fret) % 12],
      midi: tuning.midiBase[d.strIdx] + d.fret,
    })),
  };
}

/**
 * Voicing per una specie di accordo, una root e una accordatura: DERIVA le
 * forme sulla tuning e le trasporta sulla root richiesta (stessa forma
 * relativa). Ritorna [] se nessuna forma resta sul manico (fret > MAX_FRET).
 */
export function chordVoicings(tuningKey: string, spec: ChordSpec, rootPc: number): DerivedVoicing[] {
  const tuning = (TUNINGS as Record<string, Tuning>)[tuningKey];
  if (!tuning) return [];
  if (tuningKey === 'gtr-6') return guitarVoicings(tuning, spec, rootPc);
  return deriveVoicings(tuning, spec)
    .map(v => transpose(v, tuning, rootPc))
    .filter((v): v is DerivedVoicing => v !== null);
}

/** Traspone un voicing (root a qualsiasi tasto) sulla root pc richiesta. */
function transpose(v: DerivedVoicing, tuning: Tuning, rootPc: number): DerivedVoicing | null {
  const rootDot = v.dots.find(d => d.isRoot);
  if (!rootDot) return null;
  const curPc = (tuning.notes[rootDot.strIdx] + rootDot.fret) % 12;
  const shift = (rootPc - curPc + 12) % 12;
  const dots = v.dots.map(d => {
    const fret = d.fret + shift;
    return {
      ...d,
      fret,
      noteName: CHORD_NOTES[(tuning.notes[d.strIdx] + fret) % 12],
      midi: tuning.midiBase[d.strIdx] + fret,
    };
  });
  if (dots.some(d => d.fret < 0 || d.fret > MAX_FRET)) return null;
  return {
    ...v,
    barres: v.barres?.map(b => ({ ...b, fret: b.fret + shift })),
    dots,
  };
}

export function chordField(type: ChordSpec, field: 'name' | 'desc', lang: string): string {
  const l = (lang === 'it' ? 'it' : 'en') as 'it' | 'en';
  return type[l][field] || type.en[field];
}