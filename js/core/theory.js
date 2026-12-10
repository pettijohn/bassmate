const NOTES_EN = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"];
const NOTES_IT = ["Do", "Do#", "Re", "Re#", "Mi", "Fa", "Fa#", "Sol", "Sol#", "La", "La#", "Si"];
const SCALE_GROUPS = {
  base: { it: "Base", en: "Base" },
  penta: { it: "Pentatoniche", en: "Pentatonics" },
  modes: { it: "Modi", en: "Modes" },
  arps: { it: "Arpeggi", en: "Arpeggios" },
  jazz: { it: "Jazz", en: "Jazz" },
  world: { it: "Mondo", en: "World" }
};
const SCALES = {
  /* ---------- BASE ---------- */
  major: {
    group: "base",
    iv: [0, 2, 4, 5, 7, 9, 11],
    dg: ["1", "2", "3", "4", "5", "6", "7"],
    it: { name: "Maggiore", short: "Magg.", desc: "La scala fondamentale, suono brillante e allegro. Base di pop, rock e country." },
    en: { name: "Major", short: "Maj", desc: "The fundamental scale: bright and happy. Backbone of pop, rock and country." },
    genres: ["pop", "rock", "country"]
  },
  minor: {
    group: "base",
    iv: [0, 2, 3, 5, 7, 8, 10],
    dg: ["1", "2", "\u266D3", "4", "5", "\u266D6", "\u266D7"],
    it: { name: "Minore Naturale", short: "Min.", desc: "Suono malinconico e scuro. Onnipresente in rock, metal e ballate." },
    en: { name: "Natural Minor", short: "Min", desc: "Dark, melancholic sound. Everywhere in rock, metal and ballads." },
    genres: ["rock", "metal", "pop"]
  },
  /* ---------- PENTATONICHE ---------- */
  minPenta: {
    group: "penta",
    iv: [0, 3, 5, 7, 10],
    dg: ["1", "\u266D3", "4", "5", "\u266D7"],
    it: { name: "Pentatonica Minore", short: "Pent.m", desc: "LA scala del bassista: cinque note infallibili per riff e walking in rock, blues e funk." },
    en: { name: "Minor Pentatonic", short: "Min.Pent", desc: "The bassist's go-to: five safe notes for riffs and walking lines in rock, blues and funk." },
    genres: ["blues", "funk", "rock", "metal"]
  },
  majPenta: {
    group: "penta",
    iv: [0, 2, 4, 7, 9],
    dg: ["1", "2", "3", "5", "6"],
    it: { name: "Pentatonica Maggiore", short: "Pent.M", desc: "Versione luminosa della pentatonica, perfetta per country, pop e groove allegri." },
    en: { name: "Major Pentatonic", short: "Maj.Pent", desc: "The bright pentatonic: perfect for country, pop and upbeat grooves." },
    genres: ["country", "pop", "funk"]
  },
  blues: {
    group: "penta",
    iv: [0, 3, 5, 6, 7, 10],
    dg: ["1", "\u266D3", "4", "\u266D5", "5", "\u266D7"],
    it: { name: "Blues (Minore)", short: "Blues", desc: 'Pentatonica minore + la "blue note" (\u266D5). Il sapore sporco di blues, funk e rock.' },
    en: { name: "Blues (Minor)", short: "Blues", desc: 'Minor pentatonic plus the \u266D5 "blue note". The gritty flavour of blues, funk and rock.' },
    genres: ["blues", "funk", "rock"]
  },
  majBlues: {
    group: "penta",
    iv: [0, 2, 3, 4, 7, 9],
    dg: ["1", "2", "\u266D3", "3", "5", "6"],
    it: { name: "Blues Maggiore", short: "BluesM", desc: "Pentatonica maggiore con blue note di passaggio: groove rotondi, country-blues e southern rock." },
    en: { name: "Major Blues", short: "BluesM", desc: "Major pentatonic with a passing blue note: round grooves, country-blues and southern rock." },
    genres: ["blues", "country", "rock"]
  },
  /* ---------- MODI ---------- */
  dorian: {
    group: "modes",
    iv: [0, 2, 3, 5, 7, 9, 10],
    dg: ["1", "2", "\u266D3", "4", "5", "6", "\u266D7"],
    it: { name: "Dorico", short: "Dorian", desc: 'Minore con 6\xAA maggiore: il modo del funk e del jazz-fusion. Groove minore ma "aperto".' },
    en: { name: "Dorian", short: "Dorian", desc: "Minor with a major 6th: the funk and jazz-fusion mode. Minor but open-sounding." },
    genres: ["funk", "jazz", "rock"]
  },
  phrygian: {
    group: "modes",
    iv: [0, 1, 3, 5, 7, 8, 10],
    dg: ["1", "\u266D2", "\u266D3", "4", "5", "\u266D6", "\u266D7"],
    it: { name: "Frigio", short: "Phrygian", desc: "La \u266D2 d\xE0 un sapore spagnolo/oscuro. Amato da metal e flamenco." },
    en: { name: "Phrygian", short: "Phrygian", desc: "The \u266D2 gives a dark, Spanish flavour. Loved in metal and flamenco." },
    genres: ["metal", "latin"]
  },
  lydian: {
    group: "modes",
    iv: [0, 2, 4, 6, 7, 9, 11],
    dg: ["1", "2", "3", "\u266F4", "5", "6", "7"],
    it: { name: "Lidio", short: "Lydian", desc: "Maggiore con \u266F4 sognante. Colonne sonore, fusion e prog." },
    en: { name: "Lydian", short: "Lydian", desc: "Major with a dreamy \u266F4. Film scores, fusion and prog." },
    genres: ["jazz", "rock"]
  },
  mixo: {
    group: "modes",
    iv: [0, 2, 4, 5, 7, 9, 10],
    dg: ["1", "2", "3", "4", "5", "6", "\u266D7"],
    it: { name: "Misolidio", short: "Mixo.", desc: "Maggiore con \u266D7: il modo dominante per eccellenza. Blues, funk e rock'n'roll." },
    en: { name: "Mixolydian", short: "Mixo.", desc: "Major with \u266D7: the dominant mode. Blues, funk and rock'n'roll." },
    genres: ["blues", "funk", "rock"]
  },
  locrian: {
    group: "modes",
    iv: [0, 1, 3, 5, 6, 8, 10],
    dg: ["1", "\u266D2", "\u266D3", "4", "\u266D5", "\u266D6", "\u266D7"],
    it: { name: "Locrio", short: "Locrian", desc: "Il modo pi\xF9 instabile (\u266D5). Tensione su accordi semidiminuiti, metal estremo e jazz." },
    en: { name: "Locrian", short: "Locrian", desc: "The most unstable mode (\u266D5). Tension over half-diminished chords, extreme metal and jazz." },
    genres: ["metal", "jazz"]
  },
  /* ---------- ARPEGGI ---------- */
  majTriad: {
    group: "arps",
    iv: [0, 4, 7],
    dg: ["1", "3", "5"],
    it: { name: "Triade Maggiore", short: "Maj", desc: "Le tre note dell'accordo maggiore: la spina dorsale di ogni linea di basso." },
    en: { name: "Major Triad", short: "Maj", desc: "The three notes of a major chord: the backbone of any bass line." },
    genres: ["pop", "rock", "country"]
  },
  minTriad: {
    group: "arps",
    iv: [0, 3, 7],
    dg: ["1", "\u266D3", "5"],
    it: { name: "Triade Minore", short: "min", desc: "Arpeggio minore: fondamentale, terza minore e quinta. Groove e ballate." },
    en: { name: "Minor Triad", short: "min", desc: "Minor arpeggio: root, minor third, fifth. Grooves and ballads." },
    genres: ["pop", "rock"]
  },
  maj7: {
    group: "arps",
    iv: [0, 4, 7, 11],
    dg: ["1", "3", "5", "7"],
    it: { name: "Maggiore 7", short: "Maj7", desc: "Arpeggio jazz/soul elegante. Ottimo per linee melodiche sopra accordi maj7." },
    en: { name: "Major 7", short: "Maj7", desc: "Elegant jazz/soul arpeggio. Great melodic lines over maj7 chords." },
    genres: ["jazz", "funk"]
  },
  min7: {
    group: "arps",
    iv: [0, 3, 7, 10],
    dg: ["1", "\u266D3", "5", "\u266D7"],
    it: { name: "Minore 7", short: "min7", desc: "L'arpeggio del groove per eccellenza. Funk, soul e jazz vivono qui." },
    en: { name: "Minor 7", short: "min7", desc: "The ultimate groove arpeggio. Funk, soul and jazz live here." },
    genres: ["funk", "jazz", "rock"]
  },
  dom7: {
    group: "arps",
    iv: [0, 4, 7, 10],
    dg: ["1", "3", "5", "\u266D7"],
    it: { name: "Dominante 7", short: "Dom7", desc: 'Arpeggio di tensione che "vuole risolvere". Cuore del blues e del turnaround jazz.' },
    en: { name: "Dominant 7", short: "Dom7", desc: "A tension arpeggio that wants to resolve. Heart of blues and jazz turnarounds." },
    genres: ["blues", "jazz", "funk"]
  },
  m7b5: {
    group: "arps",
    iv: [0, 3, 6, 10],
    dg: ["1", "\u266D3", "\u266D5", "\u266D7"],
    it: { name: "Semidiminuito (m7\u266D5)", short: "m7\u266D5", desc: "L'accordo del II grado minore jazz. Tensione raffinata." },
    en: { name: "Half-diminished (m7\u266D5)", short: "m7\u266D5", desc: "The jazz minor II chord. Refined tension." },
    genres: ["jazz"]
  },
  dim7: {
    group: "arps",
    iv: [0, 3, 6, 9],
    dg: ["1", "\u266D3", "\u266D5", "\u{1D12B}7"],
    it: { name: "Diminuito 7", short: "Dim7", desc: "Arpeggio simmetrico di passaggio, suspense e cromatismi." },
    en: { name: "Diminished 7", short: "Dim7", desc: "Symmetric passing arpeggio: suspense and chromatic moves." },
    genres: ["jazz", "metal"]
  },
  aug: {
    group: "arps",
    iv: [0, 4, 8],
    dg: ["1", "3", "\u266F5"],
    it: { name: "Aumentata", short: "Aug", desc: 'Triade simmetrica sospesa, colore "irrisolto". Fusion e sperimentazione.' },
    en: { name: "Augmented", short: "Aug", desc: "Symmetric suspended triad, unresolved colour. Fusion and experimentation." },
    genres: ["jazz"]
  },
  /* ---------- JAZZ avanzate ---------- */
  bebopDom: {
    group: "jazz",
    iv: [0, 2, 4, 5, 7, 9, 10, 11],
    dg: ["1", "2", "3", "4", "5", "6", "\u266D7", "7"],
    it: { name: "Bebop Dominante", short: "Bebop7", desc: "Misolidio con nota di passaggio (7): linee walking fluide a otto note per battuta." },
    en: { name: "Bebop Dominant", short: "Bebop7", desc: "Mixolydian with a passing 7th: smooth eight-note-per-bar walking lines." },
    genres: ["jazz"]
  },
  lydianDom: {
    group: "jazz",
    iv: [0, 2, 4, 6, 7, 9, 10],
    dg: ["1", "2", "3", "\u266F4", "5", "6", "\u266D7"],
    it: { name: "Lidio Dominante", short: "LydDom", desc: "Misolidio con \u266F4: il suono fusion/Hendrix sui dominanti. 4\xBA modo della minore melodica." },
    en: { name: "Lydian Dominant", short: "LydDom", desc: "Mixolydian with \u266F4: the fusion/Hendrix sound over dominants. 4th mode of melodic minor." },
    genres: ["jazz", "funk"]
  },
  altered: {
    group: "jazz",
    iv: [0, 1, 3, 4, 6, 8, 10],
    dg: ["1", "\u266D9", "\u266F9", "3", "\u266D5", "\u266F5", "\u266D7"],
    it: { name: "Alterata (Super Locria)", short: "Alt", desc: "Massima tensione sui dominanti: tutte le alterazioni. 7\xBA modo della minore melodica." },
    en: { name: "Altered (Super Locrian)", short: "Alt", desc: "Maximum dominant tension: every alteration. 7th mode of melodic minor." },
    genres: ["jazz"]
  },
  phrygianDom: {
    group: "jazz",
    iv: [0, 1, 4, 5, 7, 8, 10],
    dg: ["1", "\u266D2", "3", "4", "5", "\u266D6", "\u266D7"],
    it: { name: "Frigio Dominante (Spagnola)", short: "PhrDom", desc: "Il suono flamenco/medio-orientale: 5\xBA modo della minore armonica." },
    en: { name: "Phrygian Dominant (Spanish)", short: "PhrDom", desc: "The flamenco / Middle-Eastern sound: 5th mode of harmonic minor." },
    genres: ["latin", "metal"]
  },
  /* ---------- MONDO / SIMMETRICHE ---------- */
  harmMin: {
    group: "world",
    iv: [0, 2, 3, 5, 7, 8, 11],
    dg: ["1", "2", "\u266D3", "4", "5", "\u266D6", "7"],
    it: { name: "Minore Armonica", short: "Min.Arm.", desc: "Minore con 7\xAA maggiore: suono drammatico, neoclassico e metal." },
    en: { name: "Harmonic Minor", short: "Harm.Min", desc: "Minor with a major 7th: dramatic, neoclassical and metal sound." },
    genres: ["metal", "latin", "jazz"]
  },
  melMin: {
    group: "world",
    iv: [0, 2, 3, 5, 7, 9, 11],
    dg: ["1", "2", "\u266D3", "4", "5", "6", "7"],
    it: { name: "Minore Melodica", short: "Min.Mel.", desc: 'Minore "jazz": 6\xAA e 7\xAA maggiori in salita. Sorgente di lidio dom e alterata.' },
    en: { name: "Melodic Minor", short: "Mel.Min", desc: 'The "jazz minor": raised 6th and 7th. Source of lydian dominant and altered.' },
    genres: ["jazz"]
  },
  hungarianMin: {
    group: "world",
    iv: [0, 2, 3, 6, 7, 8, 11],
    dg: ["1", "2", "\u266D3", "\u266F4", "5", "\u266D6", "7"],
    it: { name: "Minore Ungherese", short: "Ungh.", desc: "Due seconde aumentate: sapore gitano/est-europeo, intenso e esotico." },
    en: { name: "Hungarian Minor", short: "Hung.", desc: "Two augmented seconds: a gypsy / Eastern-European exotic flavour." },
    genres: ["metal", "latin"]
  },
  dim: {
    group: "world",
    iv: [0, 2, 3, 5, 6, 8, 9, 11],
    dg: ["1", "2", "\u266D3", "4", "\u266D5", "\u266D6", "6", "7"],
    it: { name: "Diminuita (Tono-Semitono)", short: "Dim.", desc: "Scala simmetrica a 8 note: tensione e passaggi su accordi diminuiti." },
    en: { name: "Diminished (Whole-Half)", short: "Dim.", desc: "Symmetric 8-note scale: tension and passages over diminished chords." },
    genres: ["jazz", "metal"]
  },
  whole: {
    group: "world",
    iv: [0, 2, 4, 6, 8, 10],
    dg: ["1", "2", "3", "\u266F4", "\u266F5", "\u266D7"],
    it: { name: "Esatonale (Whole Tone)", short: "Whole", desc: "Solo toni interi: sospesa e onirica, tipica del colore dominante alterato." },
    en: { name: "Whole Tone", short: "Whole", desc: "All whole steps: suspended and dreamy, a classic altered-dominant colour." },
    genres: ["jazz"]
  },
  chromatic: {
    group: "world",
    iv: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11],
    dg: ["1", "\u266D2", "2", "\u266D3", "3", "4", "\u266D5", "5", "\u266D6", "6", "\u266D7", "7"],
    it: { name: "Cromatica", short: "Crom.", desc: "Tutte le 12 note: per esercizi di tecnica, passaggi e approcci cromatici." },
    en: { name: "Chromatic", short: "Chrom.", desc: "All 12 notes: for technique drills, passing tones and chromatic approaches." },
    genres: ["jazz"]
  }
};
const GENRES = {
  blues: { it: "Blues", en: "Blues", emoji: "\u{1F3BA}", scales: ["minPenta", "blues", "majBlues", "mixo", "dom7", "majPenta"] },
  funk: { it: "Funk", en: "Funk", emoji: "\u{1F3B8}", scales: ["minPenta", "dorian", "blues", "mixo", "min7", "dom7"] },
  rock: { it: "Rock", en: "Rock", emoji: "\u{1F918}", scales: ["minPenta", "minor", "majPenta", "major", "mixo", "blues"] },
  metal: { it: "Metal", en: "Metal", emoji: "\u{1F525}", scales: ["minPenta", "phrygian", "phrygianDom", "locrian", "harmMin", "hungarianMin"] },
  jazz: { it: "Jazz", en: "Jazz", emoji: "\u{1F3B7}", scales: ["dorian", "mixo", "maj7", "min7", "dom7", "bebopDom", "altered", "melMin", "lydianDom"] },
  latin: { it: "Latin", en: "Latin", emoji: "\u{1F334}", scales: ["dorian", "mixo", "phrygianDom", "harmMin", "majPenta", "majBlues"] },
  pop: { it: "Pop", en: "Pop", emoji: "\u2728", scales: ["major", "minor", "majPenta", "minPenta", "majTriad", "minTriad"] }
};
const TUNINGS = {
  "std-4": { strings: 4, chordProfile: "bass-fourths", notes: [4, 9, 2, 7], labels: ["E", "A", "D", "G"], midiBase: [28, 33, 38, 43], it: "Standard (4)", en: "Standard (4)", short: "Std 4" },
  "dropd-4": { strings: 4, chordProfile: "bass-drop", notes: [2, 9, 2, 7], labels: ["D", "A", "D", "G"], midiBase: [26, 33, 38, 43], it: "Drop D", en: "Drop D", short: "Drop D" },
  "eb-4": { strings: 4, chordProfile: "bass-fourths", notes: [3, 8, 1, 6], labels: ["E\u266D", "A\u266D", "D\u266D", "G\u266D"], midiBase: [27, 32, 37, 42], it: "Mezzo tono sotto", en: "Half-Step Down", short: "E\u266D 4" },
  "dropc-4": { strings: 4, chordProfile: "bass-drop", notes: [0, 7, 0, 5], labels: ["C", "G", "C", "F"], midiBase: [24, 31, 36, 41], it: "Drop C", en: "Drop C", short: "Drop C" },
  "bstd-4": { strings: 4, chordProfile: "bass-fourths", notes: [11, 4, 9, 2], labels: ["B", "E", "A", "D"], midiBase: [23, 28, 33, 38], it: "B Standard (4)", en: "B Standard (4)", short: "B Std 4" },
  "std-5": { strings: 5, chordProfile: "bass-fourths", notes: [11, 4, 9, 2, 7], labels: ["B", "E", "A", "D", "G"], midiBase: [23, 28, 33, 38, 43], it: "Standard (5)", en: "Standard (5)", short: "Std 5" },
  "std-6": { strings: 6, chordProfile: "bass-fourths", notes: [11, 4, 9, 2, 7, 0], labels: ["B", "E", "A", "D", "G", "C"], midiBase: [23, 28, 33, 38, 43, 48], it: "Standard (6)", en: "Standard (6)", short: "Std 6" },
  "gtr-6": { strings: 6, chordProfile: "guitar-standard", notes: [4, 9, 2, 7, 11, 4], labels: ["E", "A", "D", "G", "B", "E"], midiBase: [40, 45, 50, 55, 59, 64], it: "Chitarra (6)", en: "Guitar (6)", short: "Gtr 6" },
  "viola-4": { strings: 4, chordProfile: "viola-fifths", notes: [0, 7, 2, 9], labels: ["C", "G", "D", "A"], midiBase: [48, 55, 62, 69], it: "Viola (4)", en: "Viola (4)", short: "Viola" },
  "nstd-6": { strings: 6, chordProfile: "new-standard", notes: [0, 7, 2, 9, 4, 7], labels: ["C", "G", "D", "A", "E", "G"], midiBase: [36, 43, 50, 57, 64, 67], it: "New Standard (6)", en: "New Standard (6)", short: "NST 6" }
};
const THICKNESS = { 4: [4.5, 3.5, 2.5, 1.5], 5: [5, 4, 3, 2, 1.5], 6: [5, 4, 3, 2, 1.5, 1] };
const FRETS = 17;
const BOX = 5;
const MARKERS = [3, 5, 7, 9, 12, 15, 17];
const DOUBLE_MARKS = /* @__PURE__ */ new Set([12]);
function harmonize(root, scaleKey) {
  const iv = SCALES[scaleKey].iv;
  if (iv.length !== 7) return null;
  const pcs = iv.map((i) => (+root + i) % 12);
  const ROMAN = ["I", "II", "III", "IV", "V", "VI", "VII"];
  return pcs.map((rootPc, i) => {
    const third = (pcs[(i + 2) % 7] - rootPc + 12) % 12;
    const fifth = (pcs[(i + 4) % 7] - rootPc + 12) % 12;
    let suffix = "?", roman = ROMAN[i], quality = "other";
    if (third === 4 && fifth === 7) {
      suffix = "";
      quality = "maj";
    } else if (third === 3 && fifth === 7) {
      suffix = "m";
      quality = "min";
      roman = roman.toLowerCase();
    } else if (third === 3 && fifth === 6) {
      suffix = "\xB0";
      quality = "dim";
      roman = roman.toLowerCase();
    } else if (third === 4 && fifth === 8) {
      suffix = "+";
      quality = "aug";
    }
    return { roman, rootPc, name: NOTES_EN[rootPc] + suffix, quality };
  });
}
function getNoteName(noteIndex, label) {
  return label === "solfege" ? NOTES_IT[noteIndex] : NOTES_EN[noteIndex];
}
function scaleNotes(root, scaleKey) {
  return SCALES[scaleKey].iv.map((i) => (+root + i) % 12);
}
function getScaleSequence(root, scaleKey) {
  const notes = scaleNotes(root, scaleKey);
  if (notes.length <= 1) return notes;
  return [...notes, ...[...notes].slice(1, -1).reverse()];
}
function getDeg(noteIndex, root, scaleKey) {
  const d = (noteIndex - root + 12) % 12;
  const i = SCALES[scaleKey].iv.indexOf(d);
  return i >= 0 ? SCALES[scaleKey].dg[i] : null;
}
function intervalFormula(ivs) {
  return ivs.map((v, i) => {
    const next = i < ivs.length - 1 ? ivs[i + 1] : ivs[0] + 12;
    const d = next - v;
    return d === 1 ? "S" : d === 2 ? "T" : d === 3 ? "T+S" : String(d);
  }).join(" ");
}
function scaleField(scaleKey, field, lang) {
  const s = SCALES[scaleKey];
  return s[lang] && s[lang][field] || s.en && s.en[field] || scaleKey;
}
export {
  BOX,
  DOUBLE_MARKS,
  FRETS,
  GENRES,
  MARKERS,
  NOTES_EN,
  NOTES_IT,
  SCALES,
  SCALE_GROUPS,
  THICKNESS,
  TUNINGS,
  getDeg,
  getNoteName,
  getScaleSequence,
  harmonize,
  intervalFormula,
  scaleField,
  scaleNotes
};
