import { TUNINGS } from "./theory.js";
const CHORD_NOTES = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"];
const MAX_FRET_SPAN = 4;
const MAX_ROOT_FRET = 12;
const MAX_PITCH_SPAN = 26;
const MAX_FRET = 15;
const VOICING_LIMIT = 3;
const CHORD_TYPES = [
  {
    id: "power5",
    symbol: "5",
    it: { name: "Power 5a", desc: "Solo fondamentale e quinta: l'accordo del rock e del metal, potente e neutro." },
    en: { name: "Power 5th", desc: "Root and fifth only: the rock and metal chord, powerful and neutral." },
    genres: ["rock", "metal"],
    intervals: [0, 7],
    degrees: ["R", "5"]
  },
  {
    id: "octave",
    symbol: "8va",
    it: { name: "Ottava", desc: `Fondamentale raddoppiata all'ottava: il "riff a ottave" di funk e disco.` },
    en: { name: "Octave", desc: "Root doubled an octave up: the funk and disco octave riff." },
    genres: ["funk", "pop"],
    intervals: [0, 12],
    degrees: ["R", "8"]
  },
  {
    id: "power5oct",
    symbol: "5+8",
    it: { name: "Power + Ottava", desc: "Power chord con l'ottava: corpo pieno per riff potenti." },
    en: { name: "Power + Octave", desc: "Power chord plus octave: full body for heavy riffs." },
    genres: ["rock", "metal"],
    intervals: [0, 7, 12],
    degrees: ["R", "5", "8"]
  },
  {
    id: "major",
    symbol: "",
    it: { name: "Maggiore", desc: "Triade maggiore (R\xB73\xB75): suono pieno e luminoso." },
    en: { name: "Major", desc: "Major triad (R\xB73\xB75): full, bright sound." },
    genres: ["pop", "rock", "country"],
    intervals: [0, 4, 7],
    degrees: ["R", "3", "5"]
  },
  {
    id: "minor",
    symbol: "m",
    it: { name: "Minore", desc: "Triade minore (R\xB7\u266D3\xB75): colore scuro e malinconico." },
    en: { name: "Minor", desc: "Minor triad (R\xB7\u266D3\xB75): dark, melancholic colour." },
    genres: ["pop", "rock"],
    intervals: [0, 3, 7],
    degrees: ["R", "\u266D3", "5"]
  },
  {
    id: "sus2",
    symbol: "sus2",
    it: { name: "Sospesa 2", desc: "La 2\xAA al posto della 3\xAA: suono aperto e sospeso." },
    en: { name: "Suspended 2", desc: "The 2nd replaces the 3rd: open, suspended sound." },
    genres: ["pop", "rock"],
    intervals: [0, 2, 7],
    degrees: ["R", "2", "5"]
  },
  {
    id: "sus4",
    symbol: "sus4",
    it: { name: "Sospesa 4", desc: "La 4\xAA al posto della 3\xAA: tensione che chiede risoluzione." },
    en: { name: "Suspended 4", desc: "The 4th replaces the 3rd: tension wanting to resolve." },
    genres: ["pop", "rock"],
    intervals: [0, 5, 7],
    degrees: ["R", "4", "5"]
  },
  {
    id: "aug",
    symbol: "+",
    it: { name: "Aumentata", desc: "Quinta aumentata (R\xB73\xB7\u266F5): colore sospeso e inquieto." },
    en: { name: "Augmented", desc: "Raised fifth (R\xB73\xB7\u266F5): suspended, restless colour." },
    genres: ["jazz"],
    intervals: [0, 4, 8],
    degrees: ["R", "3", "\u266F5"]
  },
  {
    id: "dim",
    symbol: "\xB0",
    it: { name: "Diminuita", desc: "Terza e quinta abbassate (R\xB7\u266D3\xB7\u266D5): tensione drammatica." },
    en: { name: "Diminished", desc: "Lowered third and fifth (R\xB7\u266D3\xB7\u266D5): dramatic tension." },
    genres: ["jazz", "metal"],
    intervals: [0, 3, 6],
    degrees: ["R", "\u266D3", "\u266D5"]
  },
  {
    id: "dom7",
    symbol: "7",
    it: { name: "Dominante 7", desc: "R\xB73\xB7\u266D7: la tensione del blues e del turnaround jazz." },
    en: { name: "Dominant 7", desc: "R\xB73\xB7\u266D7: the tension of blues and jazz turnarounds." },
    genres: ["blues", "jazz", "funk"],
    intervals: [0, 4, 10],
    degrees: ["R", "3", "\u266D7"]
  },
  {
    id: "maj7",
    symbol: "maj7",
    it: { name: "Maggiore 7", desc: "R\xB73\xB77: morbido ed elegante, suono soul e jazz." },
    en: { name: "Major 7", desc: "R\xB73\xB77: soft and elegant, soul and jazz sound." },
    genres: ["jazz", "funk"],
    intervals: [0, 4, 11],
    degrees: ["R", "3", "7"]
  },
  {
    id: "min7",
    symbol: "m7",
    it: { name: "Minore 7", desc: "R\xB7\u266D3\xB7\u266D7: l'accordo del groove, cuore di funk e soul." },
    en: { name: "Minor 7", desc: "R\xB7\u266D3\xB7\u266D7: the groove chord, heart of funk and soul." },
    genres: ["funk", "jazz"],
    intervals: [0, 3, 10],
    degrees: ["R", "\u266D3", "\u266D7"]
  }
];
const shape = (name, rootString, frets, degrees, barres = []) => ({ name, rootString, frets, degrees, barres });
const GUITAR_SHAPES = {
  power5: [
    shape("E-string power shape", 0, [0, 2, null, null, null, null], ["R", "5", null, null, null, null]),
    shape("A-string power shape", 1, [null, 0, 2, null, null, null], [null, "R", "5", null, null, null]),
    shape("D-string power shape", 2, [null, null, 0, 2, null, null], [null, null, "R", "5", null, null])
  ],
  octave: [
    shape("E-string octave shape", 0, [0, null, 2, null, null, null], ["R", null, "8", null, null, null]),
    shape("A-string octave shape", 1, [null, 0, null, 2, null, null], [null, "R", null, "8", null, null]),
    shape("D-string octave shape", 2, [null, null, 0, null, 3, null], [null, null, "R", null, "8", null])
  ],
  power5oct: [
    shape("E-string power shape", 0, [0, 2, 2, null, null, null], ["R", "5", "8", null, null, null]),
    shape("A-string power shape", 1, [null, 0, 2, 2, null, null], [null, "R", "5", "8", null, null]),
    shape("D-string power shape", 2, [null, null, 0, 2, 3, null], [null, null, "R", "5", "8", null])
  ],
  major: [
    shape("C shape", 1, [null, 0, -1, -3, -2, -3], [null, "R", "3", "5", "R", "3"], [{ fretOffset: -3, fromStr: 3, toStr: 5 }]),
    shape("A shape", 1, [null, 0, 2, 2, 2, 0], [null, "R", "5", "R", "3", "5"], [
      { fretOffset: 0, fromStr: 1, toStr: 5 },
      { fretOffset: 2, fromStr: 2, toStr: 4 }
    ]),
    shape("G shape", 0, [0, -1, -3, -3, -3, 0], ["R", "3", "5", "R", "3", "R"], [{ fretOffset: -3, fromStr: 2, toStr: 4 }]),
    shape("E shape", 0, [0, 2, 2, 1, 0, 0], ["R", "5", "R", "3", "5", "R"], [{ fretOffset: 0, fromStr: 0, toStr: 5 }]),
    shape("D shape", 2, [null, null, 0, 2, 3, 2], [null, null, "R", "5", "R", "3"], [{ fretOffset: 2, fromStr: 3, toStr: 5 }])
  ],
  minor: [
    shape("E minor shape", 0, [0, 2, 2, 0, 0, 0], ["R", "5", "R", "\u266D3", "5", "R"], [{ fretOffset: 0, fromStr: 0, toStr: 5 }]),
    shape("A minor shape", 1, [null, 0, 2, 2, 1, 0], [null, "R", "5", "R", "\u266D3", "5"], [{ fretOffset: 0, fromStr: 1, toStr: 5 }]),
    shape("D minor shape", 2, [null, null, 0, 2, 3, 1], [null, null, "R", "5", "R", "\u266D3"])
  ],
  sus2: [
    shape("E sus2 shape", 0, [0, 2, 4, 4, 0, 0], ["R", "5", "2", "5", "5", "R"], [{ fretOffset: 0, fromStr: 0, toStr: 5 }]),
    shape("A sus2 shape", 1, [null, 0, 2, 2, 0, 0], [null, "R", "5", "R", "2", "5"], [{ fretOffset: 0, fromStr: 1, toStr: 5 }]),
    shape("D sus2 shape", 2, [null, null, 0, 2, 3, 0], [null, null, "R", "5", "R", "2"])
  ],
  sus4: [
    shape("E sus4 shape", 0, [0, 2, 2, 2, 0, 0], ["R", "5", "R", "4", "5", "R"], [{ fretOffset: 0, fromStr: 0, toStr: 5 }]),
    shape("A sus4 shape", 1, [null, 0, 2, 2, 3, 0], [null, "R", "5", "R", "4", "5"], [{ fretOffset: 0, fromStr: 1, toStr: 5 }]),
    shape("D sus4 shape", 2, [null, null, 0, 2, 3, 3], [null, null, "R", "5", "R", "4"], [{ fretOffset: 3, fromStr: 4, toStr: 5 }])
  ],
  aug: [
    shape("E augmented shape", 0, [0, 3, 2, 1, 1, 0], ["R", "\u266F5", "R", "3", "\u266F5", "R"], [{ fretOffset: 0, fromStr: 0, toStr: 5 }]),
    shape("A augmented shape", 1, [null, 0, 3, 2, 2, 1], [null, "R", "\u266F5", "R", "3", "\u266F5"])
  ],
  dim: [
    shape("E diminished shape", 0, [0, 1, 2, 0, null, null], ["R", "\u266D5", "R", "\u266D3", null, null], [{ fretOffset: 0, fromStr: 0, toStr: 3 }]),
    shape("A diminished shape", 1, [null, 0, 1, 2, 1, null], [null, "R", "\u266D5", "R", "\u266D3", null])
  ],
  dom7: [
    shape("E7 shape", 0, [0, 2, 0, 1, 0, 0], ["R", "5", "\u266D7", "3", "5", "R"], [{ fretOffset: 0, fromStr: 0, toStr: 5 }]),
    shape("A7 shape", 1, [null, 0, 2, 0, 2, 0], [null, "R", "5", "\u266D7", "3", "5"], [{ fretOffset: 0, fromStr: 1, toStr: 5 }]),
    shape("D7 shape", 2, [null, null, 0, 2, 1, 2], [null, null, "R", "5", "\u266D7", "3"])
  ],
  maj7: [
    shape("Emaj7 shape", 0, [0, 2, 1, 1, 0, 0], ["R", "5", "7", "3", "5", "R"], [{ fretOffset: 0, fromStr: 0, toStr: 5 }]),
    shape("Amaj7 shape", 1, [null, 0, 2, 1, 2, 0], [null, "R", "5", "7", "3", "5"], [{ fretOffset: 0, fromStr: 1, toStr: 5 }]),
    shape("Dmaj7 shape", 2, [null, null, 0, 2, 2, 2], [null, null, "R", "5", "7", "3"], [{ fretOffset: 2, fromStr: 3, toStr: 5 }])
  ],
  min7: [
    shape("Em7 shape", 0, [0, 2, 0, 0, 0, 0], ["R", "5", "\u266D7", "\u266D3", "5", "R"], [{ fretOffset: 0, fromStr: 0, toStr: 5 }]),
    shape("Am7 shape", 1, [null, 0, 2, 0, 1, 0], [null, "R", "5", "\u266D7", "\u266D3", "5"], [{ fretOffset: 0, fromStr: 1, toStr: 5 }]),
    shape("Dm7 shape", 2, [null, null, 0, 2, 1, 1], [null, null, "R", "5", "\u266D7", "\u266D3"], [{ fretOffset: 1, fromStr: 4, toStr: 5 }])
  ]
};
const GUITAR_VOICING_LIMIT = 6;
function guitarVoicings(tuning, spec, rootPc) {
  const templates = GUITAR_SHAPES[spec.id] || [];
  const found = [];
  const seen = /* @__PURE__ */ new Set();
  templates.forEach((template, order) => {
    for (let rootFret = 0; rootFret <= MAX_FRET; rootFret++) {
      if ((tuning.notes[template.rootString] + rootFret) % 12 !== rootPc) continue;
      const dots = [];
      let valid = true;
      for (let strIdx = 0; strIdx < tuning.strings; strIdx++) {
        const offset = template.frets[strIdx];
        const deg = template.degrees[strIdx];
        if (offset === null || deg === null) continue;
        const fret = rootFret + offset;
        if (fret < 0 || fret > MAX_FRET) {
          valid = false;
          break;
        }
        dots.push({
          strIdx,
          fret,
          deg,
          isRoot: deg === "R",
          noteName: CHORD_NOTES[(tuning.notes[strIdx] + fret) % 12],
          midi: tuning.midiBase[strIdx] + fret
        });
      }
      if (!valid || dots.length === 0) continue;
      const key = dots.map((d) => `${d.strIdx}:${d.fret}`).join(",");
      if (seen.has(key)) continue;
      seen.add(key);
      const barres = (template.barres || []).map((b) => ({ fret: rootFret + b.fretOffset, fromStr: b.fromStr, toStr: b.toStr })).filter((b) => b.fret > 0 && b.fret <= MAX_FRET);
      found.push({
        position: Math.min(...dots.map((d) => d.fret)),
        order,
        voicing: {
          rootLabel: tuning.labels[template.rootString],
          shapeName: template.name,
          barres,
          dots
        }
      });
    }
  });
  return found.sort((a, b) => a.position - b.position || a.order - b.order).slice(0, GUITAR_VOICING_LIMIT).map((item) => item.voicing);
}
const relativeShape = (name, notes, rootStrings, barres = []) => ({
  name,
  rootStrings,
  barres,
  notes: notes.map(([stringOffset, fretOffset, degree]) => ({ stringOffset, fretOffset, degree }))
});
const BASS_FOURTHS_SHAPES = {
  power5: [
    relativeShape("Power shape", [[0, 0, "R"], [1, 2, "5"]])
  ],
  octave: [
    relativeShape("Octave shape", [[0, 0, "R"], [2, 2, "8"]])
  ],
  power5oct: [
    relativeShape("Power + octave shape", [[0, 0, "R"], [1, 2, "5"], [2, 2, "8"]])
  ],
  major: [
    relativeShape("Closed major triad", [[0, 0, "R"], [1, -1, "3"], [2, -3, "5"]]),
    relativeShape("Major inversion", [[-1, 0, "5"], [0, 0, "R"], [1, -1, "3"]]),
    relativeShape("Major tenth shape", [[0, 0, "R"], [1, 2, "5"], [3, 1, "3"]])
  ],
  minor: [
    relativeShape("Closed minor triad", [[0, 0, "R"], [1, -2, "\u266D3"], [2, -3, "5"]]),
    relativeShape("Minor inversion", [[-1, 0, "5"], [0, 0, "R"], [1, -2, "\u266D3"]]),
    relativeShape("Minor tenth shape", [[0, 0, "R"], [1, 2, "5"], [3, 0, "\u266D3"]])
  ],
  sus2: [
    relativeShape("Suspended 2 shape", [[0, 0, "R"], [1, -3, "2"], [2, -3, "5"]])
  ],
  sus4: [
    relativeShape("Suspended 4 shape", [[0, 0, "R"], [1, 0, "4"], [2, -3, "5"]])
  ],
  aug: [
    relativeShape("Augmented triad", [[0, 0, "R"], [1, -1, "3"], [2, -2, "\u266F5"]])
  ],
  dim: [
    relativeShape("Diminished triad", [[0, 0, "R"], [1, -2, "\u266D3"], [2, -4, "\u266D5"]])
  ],
  dom7: [
    relativeShape("Dominant shell", [[0, 0, "R"], [1, -1, "3"], [2, 0, "\u266D7"]])
  ],
  maj7: [
    relativeShape("Major 7 shell", [[0, 0, "R"], [1, -1, "3"], [2, 1, "7"]])
  ],
  min7: [
    relativeShape("Minor 7 shell", [[0, 0, "R"], [1, -2, "\u266D3"], [2, 0, "\u266D7"]])
  ]
};
const DROP_LOW_SHAPES = {
  power5: [relativeShape("Drop power shape", [[0, 0, "R"], [1, 0, "5"]], [0], [
    { fretOffset: 0, fromStringOffset: 0, toStringOffset: 1 }
  ])],
  octave: [relativeShape("Drop octave shape", [[0, 0, "R"], [2, 0, "8"]], [0])],
  power5oct: [relativeShape("One-finger drop power shape", [[0, 0, "R"], [1, 0, "5"], [2, 0, "8"]], [0], [
    { fretOffset: 0, fromStringOffset: 0, toStringOffset: 2 }
  ])],
  major: [
    relativeShape("Open-position drop major", [[0, 0, "R"], [1, 0, "5"], [2, 4, "3"]], [0]),
    relativeShape("Drop major chord", [[0, 0, "R"], [1, 0, "5"], [2, 0, "R"], [3, -1, "3"]], [0])
  ],
  minor: [
    relativeShape("Open-position drop minor", [[0, 0, "R"], [1, 0, "5"], [2, 3, "\u266D3"]], [0]),
    relativeShape("Drop minor chord", [[0, 0, "R"], [1, 0, "5"], [2, 0, "R"], [3, -2, "\u266D3"]], [0])
  ],
  sus2: [
    relativeShape("Open-position drop sus2", [[0, 0, "R"], [1, 0, "5"], [2, 2, "2"]], [0]),
    relativeShape("Drop suspended 2 chord", [[0, 0, "R"], [1, 0, "5"], [2, 0, "R"], [3, -3, "2"]], [0])
  ],
  sus4: [relativeShape("One-finger drop sus4", [[0, 0, "R"], [1, 0, "5"], [2, 0, "R"], [3, 0, "4"]], [0], [
    { fretOffset: 0, fromStringOffset: 0, toStringOffset: 3 }
  ])],
  aug: [
    relativeShape("Open-position drop augmented", [[0, 0, "R"], [1, 1, "\u266F5"], [2, 4, "3"]], [0]),
    relativeShape("Drop augmented chord", [[0, 0, "R"], [1, 1, "\u266F5"], [2, 0, "R"], [3, -1, "3"]], [0])
  ],
  dim: [
    relativeShape("Open-position drop diminished", [[0, 0, "R"], [2, 3, "\u266D3"], [3, 1, "\u266D5"]], [0]),
    relativeShape("Drop diminished chord", [[0, 0, "R"], [1, -1, "\u266D5"], [2, 0, "R"], [3, -2, "\u266D3"]], [0])
  ],
  dom7: [
    relativeShape("Open-position drop dominant", [[0, 0, "R"], [1, 3, "\u266D7"], [2, 4, "3"]], [0]),
    relativeShape("Drop dominant shell", [[0, 0, "R"], [2, -2, "\u266D7"], [3, -1, "3"]], [0])
  ],
  maj7: [
    relativeShape("Open-position drop major 7", [[0, 0, "R"], [1, 4, "7"], [2, 4, "3"]], [0]),
    relativeShape("Drop major 7 shell", [[0, 0, "R"], [2, -1, "7"], [3, -1, "3"]], [0])
  ],
  min7: [
    relativeShape("Open-position drop minor 7", [[0, 0, "R"], [1, 3, "\u266D7"], [2, 3, "\u266D3"]], [0]),
    relativeShape("Drop minor 7 shell", [[0, 0, "R"], [2, -2, "\u266D7"], [3, -2, "\u266D3"]], [0])
  ]
};
const DROP_SHAPES = Object.fromEntries(
  CHORD_TYPES.map((spec) => [
    spec.id,
    [
      ...DROP_LOW_SHAPES[spec.id] || [],
      ...(BASS_FOURTHS_SHAPES[spec.id] || []).map((template) => ({ ...template, rootStrings: [1] }))
    ]
  ])
);
const FIFTHS_THREE_STRING_SHAPES = {
  power5: [relativeShape("Adjacent fifth", [[0, 0, "R"], [1, 0, "5"]])],
  octave: [
    relativeShape("Cross-string octave", [[0, 0, "R"], [2, -2, "8"]]),
    relativeShape("Adjacent octave", [[0, 0, "R"], [1, 5, "8"]])
  ],
  power5oct: [relativeShape("Fifths power chord", [[0, 0, "R"], [1, 0, "5"], [2, -2, "8"]])],
  major: [
    relativeShape("Major root-position triple-stop", [[0, 0, "R"], [1, 0, "5"], [2, 2, "3"]]),
    relativeShape("Major first-inversion triple-stop", [[-1, -1, "3"], [0, 0, "R"], [1, 0, "5"]]),
    relativeShape("Major second-inversion triple-stop", [[-2, -3, "5"], [-1, -1, "3"], [0, 0, "R"]])
  ],
  minor: [
    relativeShape("Minor root-position triple-stop", [[0, 0, "R"], [1, 0, "5"], [2, 1, "\u266D3"]]),
    relativeShape("Minor first-inversion triple-stop", [[-1, -2, "\u266D3"], [0, 0, "R"], [1, 0, "5"]]),
    relativeShape("Minor second-inversion triple-stop", [[-2, -3, "5"], [-1, -2, "\u266D3"], [0, 0, "R"]])
  ],
  sus2: [relativeShape("Suspended 2 triple-stop", [[0, 0, "R"], [1, 0, "5"], [2, 0, "2"]])],
  sus4: [relativeShape("Suspended 4 triple-stop", [[0, 0, "R"], [1, 0, "5"], [2, 3, "4"]])],
  aug: [
    relativeShape("Augmented root-position triple-stop", [[0, 0, "R"], [1, 1, "\u266F5"], [2, 2, "3"]]),
    relativeShape("Augmented first-inversion triple-stop", [[-1, -1, "3"], [0, 0, "R"], [1, 1, "\u266F5"]]),
    relativeShape("Augmented second-inversion triple-stop", [[-2, -2, "\u266F5"], [-1, -1, "3"], [0, 0, "R"]])
  ],
  dim: [
    relativeShape("Diminished root-position triple-stop", [[0, 0, "R"], [1, -1, "\u266D5"], [2, 1, "\u266D3"]]),
    relativeShape("Diminished first-inversion triple-stop", [[-1, -2, "\u266D3"], [0, 0, "R"], [1, -1, "\u266D5"]]),
    relativeShape("Diminished second-inversion triple-stop", [[-2, -4, "\u266D5"], [-1, -2, "\u266D3"], [0, 0, "R"]])
  ],
  dom7: [relativeShape("Dominant triple-stop", [[0, 0, "R"], [1, 3, "\u266D7"], [2, 2, "3"]])],
  maj7: [relativeShape("Major 7 triple-stop", [[0, 0, "R"], [1, 4, "7"], [2, 2, "3"]])],
  min7: [relativeShape("Minor 7 triple-stop", [[0, 0, "R"], [1, 3, "\u266D7"], [2, 1, "\u266D3"]])]
};
const FIFTHS_FOUR_STRING_SHAPES = {
  major: [
    relativeShape("Four-string major root position", [[0, 0, "R"], [1, 0, "5"], [2, 2, "3"], [3, 3, "R"]]),
    relativeShape("Four-string major first inversion", [[-1, -1, "3"], [0, 0, "R"], [1, 0, "5"], [2, 2, "3"]]),
    relativeShape("Four-string major second inversion A", [[-2, -3, "5"], [-1, -1, "3"], [0, 0, "R"], [1, -3, "3"]]),
    relativeShape("Four-string major second inversion B", [[-2, -3, "5"], [-1, -1, "3"], [0, 0, "R"], [1, 0, "5"]])
  ],
  minor: [
    relativeShape("Four-string minor root position", [[0, 0, "R"], [1, 0, "5"], [2, 1, "\u266D3"], [3, 3, "R"]]),
    relativeShape("Four-string minor first inversion A", [[-1, -2, "\u266D3"], [0, 0, "R"], [1, 0, "5"], [2, 1, "\u266D3"]]),
    relativeShape("Four-string minor first inversion B", [[-1, -2, "\u266D3"], [0, 0, "R"], [1, 0, "5"], [2, -2, "R"]]),
    relativeShape("Four-string minor second inversion", [[-2, -3, "5"], [-1, -2, "\u266D3"], [0, 0, "R"], [1, 0, "5"]])
  ],
  maj7: [
    relativeShape("Four-string major 7 root position", [[0, 0, "R"], [1, 0, "5"], [2, 2, "3"], [3, 2, "7"]]),
    relativeShape("Four-string major 7 first inversion", [[-1, -1, "3"], [0, 0, "R"], [1, 0, "5"], [2, -3, "7"]])
  ],
  min7: [
    relativeShape("Four-string minor 7 root position", [[0, 0, "R"], [1, 0, "5"], [2, 1, "\u266D3"], [3, 1, "\u266D7"]]),
    relativeShape("Four-string minor 7 first inversion", [[-3, 0, "\u266D3"], [-2, 0, "\u266D7"], [-1, 2, "5"], [0, 0, "R"]])
  ],
  dim: [
    relativeShape("Four-string diminished root position", [[0, 0, "R"], [1, -1, "\u266D5"], [2, 1, "\u266D3"], [3, 3, "R"]]),
    relativeShape("Four-string diminished first inversion", [[-1, -2, "\u266D3"], [0, 0, "R"], [1, -1, "\u266D5"], [2, 1, "\u266D3"]]),
    relativeShape("Four-string diminished second inversion", [[-2, -4, "\u266D5"], [-1, -2, "\u266D3"], [0, 0, "R"], [1, -4, "\u266D3"]])
  ],
  aug: [
    relativeShape("Four-string augmented root position", [[0, 0, "R"], [1, 1, "\u266F5"], [2, 2, "3"], [3, 3, "R"]]),
    relativeShape("Four-string augmented first inversion", [[-1, -1, "3"], [0, 0, "R"], [1, 1, "\u266F5"], [2, 2, "3"]]),
    relativeShape("Four-string augmented second inversion", [[-2, -2, "\u266F5"], [-1, -1, "3"], [0, 0, "R"], [1, 1, "\u266F5"]])
  ],
  dom7: [
    relativeShape("Four-string dominant 7 root position", [[0, 0, "R"], [1, 0, "5"], [2, 2, "3"], [3, 1, "\u266D7"]]),
    relativeShape("Four-string dominant 7 first inversion", [[-3, 1, "3"], [-2, 0, "\u266D7"], [-1, 2, "5"], [0, 0, "R"]]),
    relativeShape("Four-string dominant 7 third inversion", [[-2, 0, "\u266D7"], [-1, -1, "3"], [0, 0, "R"], [1, 0, "5"]])
  ],
  sus4: [
    relativeShape("Four-string sus4 root position A", [[0, 0, "R"], [1, -2, "4"], [2, -2, "R"], [3, -2, "5"]]),
    relativeShape("Four-string sus4 root position B", [[0, 0, "R"], [1, 0, "5"], [2, 3, "4"], [3, 3, "R"]]),
    relativeShape("Four-string sus4 second inversion", [[-1, 2, "5"], [0, 0, "R"], [1, 0, "5"], [2, 3, "4"]])
  ],
  sus2: [
    relativeShape("Four-string sus2 root position", [[0, 0, "R"], [1, 0, "5"], [2, 0, "2"], [3, -2, "5"]]),
    relativeShape("Four-string sus2 first inversion", [[-3, -1, "2"], [-2, -3, "5"], [-1, -3, "2"], [0, 0, "R"]]),
    relativeShape("Four-string sus2 second inversion A", [[-1, 2, "5"], [0, 0, "R"], [1, 0, "5"], [2, 0, "2"]]),
    relativeShape("Four-string sus2 second inversion B", [[-2, -3, "5"], [-1, -3, "2"], [0, 0, "R"], [1, 0, "5"]])
  ]
};
const FIFTHS_SHAPES = Object.fromEntries(
  CHORD_TYPES.map((spec) => [
    spec.id,
    [...FIFTHS_FOUR_STRING_SHAPES[spec.id] || [], ...FIFTHS_THREE_STRING_SHAPES[spec.id] || []]
  ])
);
const VIOLA_NUT_FRETS = {
  major: [
    [0, 0, 2, 3],
    [1, 1, 3, 4],
    [2, 2, 4, 5],
    [3, 3, 5, 6],
    [4, 4, 6, 7],
    [0, 2, 3, 0],
    [1, 3, 4, 4],
    [2, 0, 0, 2],
    [3, 1, 1, 3],
    [1, 2, 2, 0],
    [2, 3, 3, 1],
    [3, 4, 4, 2]
  ],
  minor: [
    [0, 0, 1, 3],
    [1, 1, 2, 4],
    [2, 2, 3, 5],
    [3, 3, 4, 6],
    [4, 4, 5, 7],
    [0, 1, 3, 3],
    [1, 2, 4, 4],
    [2, 0, 0, 1],
    [3, 1, 1, 2],
    [0, 2, 2, 0],
    [1, 3, 3, 1],
    [2, 4, 4, 2]
  ],
  dom7: [
    [0, 0, 2, 1],
    [1, 1, 3, 2],
    [2, 2, 4, 3],
    [3, 3, 5, 4],
    [4, 4, 6, 5],
    [3, 2, 3, 3],
    [4, 3, 4, 4],
    [5, 0, 0, 2],
    [0, 1, 4, 3],
    [1, 0, 2, 0],
    [2, 1, 3, 1],
    [3, 2, 4, 2]
  ]
};
const NEW_STANDARD_TOP_SHAPES = {
  power5: [relativeShape("Upper inverted fifth", [[-1, 2, "5"], [0, 0, "R"]], [4])],
  octave: [relativeShape("Upper A octave", [[0, 0, "R"], [2, 2, "8"]], [3])],
  power5oct: [relativeShape("Upper power chord", [[0, 0, "R"], [1, 0, "5"], [2, 2, "8"]], [3])],
  major: [relativeShape("Upper major inversion", [[-1, 2, "5"], [0, 0, "R"], [1, 1, "3"]], [4])],
  minor: [relativeShape("Upper minor inversion", [[-1, 2, "5"], [0, 0, "R"], [1, 0, "\u266D3"]], [4])],
  sus2: [relativeShape("Upper suspended 2 inversion", [[-1, 2, "5"], [0, 0, "R"], [1, -1, "2"]], [4])],
  sus4: [relativeShape("Upper suspended 4 inversion", [[-1, 2, "5"], [0, 0, "R"], [1, 2, "4"]], [4])],
  aug: [relativeShape("Upper augmented inversion", [[-1, 3, "\u266F5"], [0, 0, "R"], [1, 1, "3"]], [4])],
  dim: [relativeShape("Upper diminished inversion", [[-1, 1, "\u266D5"], [0, 0, "R"], [1, 0, "\u266D3"]], [4])],
  dom7: [relativeShape("Upper dominant chord", [[-2, 0, "\u266D7"], [-1, 2, "5"], [0, 0, "R"], [1, 1, "3"]], [4])],
  maj7: [relativeShape("Upper major 7 chord", [[-2, 1, "7"], [-1, 2, "5"], [0, 0, "R"], [1, 1, "3"]], [4])],
  min7: [relativeShape("Upper minor 7 chord", [[-2, 0, "\u266D7"], [-1, 2, "5"], [0, 0, "R"], [1, 0, "\u266D3"]], [4])]
};
const NEW_STANDARD_SHAPES = Object.fromEntries(
  CHORD_TYPES.map((spec) => [
    spec.id,
    [...FIFTHS_SHAPES[spec.id] || [], ...NEW_STANDARD_TOP_SHAPES[spec.id] || []]
  ])
);
const PROFILE_SHAPES = {
  "bass-fourths": BASS_FOURTHS_SHAPES,
  "bass-drop": DROP_SHAPES,
  "viola-fifths": FIFTHS_SHAPES,
  "new-standard": NEW_STANDARD_SHAPES
};
const DEGREE_PITCH_CLASS = {
  R: 0,
  "2": 2,
  "\u266D3": 3,
  "3": 4,
  "4": 5,
  "\u266D5": 6,
  "5": 7,
  "\u266F5": 8,
  "\u266D7": 10,
  "7": 11,
  "8": 0
};
function degreeForPitch(spec, pitchFromRoot) {
  const index = spec.intervals.findIndex((interval) => interval % 12 === pitchFromRoot);
  if (index >= 0) return spec.degrees[index];
  if (pitchFromRoot === 7 && ["dom7", "maj7", "min7"].includes(spec.id)) return "5";
  return null;
}
function violaNutVoicing(tuning, spec, rootPc) {
  const frets = VIOLA_NUT_FRETS[spec.id]?.[rootPc];
  if (!frets || frets.length !== tuning.strings) return [];
  const dots = [];
  for (let strIdx = 0; strIdx < tuning.strings; strIdx++) {
    const fret = frets[strIdx];
    const pitchClass = (tuning.notes[strIdx] + fret) % 12;
    const degree = degreeForPitch(spec, (pitchClass - rootPc + 12) % 12);
    if (!degree) return [];
    dots.push({
      strIdx,
      fret,
      deg: degree,
      isRoot: degree === "R",
      noteName: CHORD_NOTES[pitchClass],
      midi: tuning.midiBase[strIdx] + fret
    });
  }
  if (!spec.degrees.every((degree) => dots.some((dot) => dot.deg === degree))) return [];
  const root = dots.find((dot) => dot.isRoot);
  if (!root) return [];
  return [{
    rootLabel: tuning.labels[root.strIdx],
    shapeName: "Nut-position four-string chord",
    barres: [],
    dots
  }];
}
function instrumentVoicings(tuning, profile, spec, rootPc) {
  if (profile === "guitar-standard") return guitarVoicings(tuning, spec, rootPc);
  const templates = PROFILE_SHAPES[profile][spec.id] || [];
  const found = [];
  const seen = /* @__PURE__ */ new Set();
  const useRegisterFloor = profile === "bass-fourths" || profile === "bass-drop";
  const isLowRegisterChord = !["power5", "octave", "power5oct"].includes(spec.id);
  templates.forEach((template, order) => {
    const rootStrings = template.rootStrings || Array.from({ length: tuning.strings }, (_, index) => index);
    for (const rootString of rootStrings) {
      if (rootString < 0 || rootString >= tuning.strings) continue;
      for (let rootFret = 0; rootFret <= MAX_FRET; rootFret++) {
        if ((tuning.notes[rootString] + rootFret) % 12 !== rootPc) continue;
        const dots = [];
        let valid = true;
        for (const note of template.notes) {
          const strIdx = rootString + note.stringOffset;
          const fret = rootFret + note.fretOffset;
          const degreePc = DEGREE_PITCH_CLASS[note.degree];
          if (strIdx < 0 || strIdx >= tuning.strings || fret < 0 || fret > MAX_FRET || degreePc === void 0) {
            valid = false;
            break;
          }
          const pitchClass = (tuning.notes[strIdx] + fret) % 12;
          if ((pitchClass - rootPc + 12) % 12 !== degreePc) {
            valid = false;
            break;
          }
          dots.push({
            strIdx,
            fret,
            deg: note.degree,
            isRoot: note.degree === "R",
            noteName: CHORD_NOTES[pitchClass],
            midi: tuning.midiBase[strIdx] + fret
          });
        }
        if (!valid || !spec.degrees.every((degree) => dots.some((dot) => dot.deg === degree))) continue;
        dots.sort((a, b) => a.strIdx - b.strIdx);
        const key = dots.map((dot) => `${dot.strIdx}:${dot.fret}`).join(",");
        if (seen.has(key)) continue;
        seen.add(key);
        const barres = template.barres.map((barre) => ({
          fret: rootFret + barre.fretOffset,
          fromStr: rootString + barre.fromStringOffset,
          toStr: rootString + barre.toStringOffset
        })).filter((barre) => barre.fret > 0 && barre.fret <= MAX_FRET && barre.fromStr >= 0 && barre.toStr < tuning.strings);
        const rootMidi = tuning.midiBase[rootString] + rootFret;
        found.push({
          stringPenalty: profile === "viola-fifths" ? tuning.strings - dots.length : 0,
          registerPenalty: useRegisterFloor && isLowRegisterChord && rootMidi < 35 ? 1 : 0,
          position: Math.min(...dots.map((dot) => dot.fret)),
          order,
          rootMidi,
          voicing: {
            rootLabel: tuning.labels[rootString],
            shapeName: template.name,
            barres,
            dots
          }
        });
      }
    }
  });
  const candidateLimit = profile === "viola-fifths" ? 12 : 6;
  const movable = found.sort((a, b) => a.stringPenalty - b.stringPenalty || a.registerPenalty - b.registerPenalty || a.position - b.position || a.order - b.order || a.rootMidi - b.rootMidi).slice(0, candidateLimit).map((item) => item.voicing);
  if (profile !== "viola-fifths") return movable;
  const combined = [...violaNutVoicing(tuning, spec, rootPc), ...movable];
  const unique = /* @__PURE__ */ new Map();
  for (const voicing of combined) {
    const key = voicing.dots.map((dot) => `${dot.strIdx}:${dot.fret}`).join(",");
    if (!unique.has(key)) unique.set(key, voicing);
  }
  return [...unique.values()].slice(0, 12);
}
function deriveVoicings(tuning, spec, limit = VOICING_LIMIT) {
  const n = tuning.strings;
  const m = spec.intervals.length;
  const found = [];
  const seen = /* @__PURE__ */ new Set();
  for (let rootStr = 0; rootStr + m - 1 < n; rootStr++) {
    for (const strSet of stringSubsets(n, rootStr, m)) {
      for (const perm of intervalPermutations(m - 1)) {
        const intervalAt = [0, ...perm];
        for (let rootFret = 0; rootFret <= MAX_ROOT_FRET; rootFret++) {
          const rootPc = (tuning.notes[rootStr] + rootFret) % 12;
          const dots = [];
          let ok = true;
          for (let k = 0; k < m; k++) {
            const s = strSet[k];
            const iv = intervalAt[k];
            const need = (rootPc + spec.intervals[iv]) % 12;
            let fret = -1;
            for (let f = 0; f <= MAX_FRET; f++) {
              if ((tuning.notes[s] + f) % 12 !== need) continue;
              if (fret < 0 || Math.abs(f - rootFret) < Math.abs(fret - rootFret)) fret = f;
            }
            if (fret < 0) {
              ok = false;
              break;
            }
            dots.push({
              strIdx: s,
              fret,
              deg: spec.degrees[iv],
              isRoot: iv === 0,
              noteName: "",
              midi: 0
            });
          }
          if (!ok) continue;
          if (dots[0].strIdx !== rootStr || !dots[0].isRoot) continue;
          const frets = dots.map((d) => d.fret);
          const fretSpan = Math.max(...frets) - Math.min(...frets);
          if (fretSpan > MAX_FRET_SPAN) continue;
          const midis = dots.map((d) => tuning.midiBase[d.strIdx] + d.fret);
          const pitchSpan = Math.max(...midis) - Math.min(...midis);
          const shape2 = dots.map((d) => `${d.strIdx - rootStr}:${d.fret - rootFret}`).join(",");
          const key = `${rootStr}|${shape2}`;
          if (seen.has(key)) continue;
          seen.add(key);
          const score = rootStr * 1e6 + rootFret * 1e4 + fretSpan * 100 + pitchSpan;
          found.push({ score, pitchSpan, voicing: complete(voicingFrom(dots, tuning.labels[rootStr]), tuning) });
        }
      }
    }
  }
  const compact = found.filter((f) => f.pitchSpan <= MAX_PITCH_SPAN);
  const pool = compact.length > 0 ? compact : found;
  pool.sort((a, b) => a.score - b.score);
  const out = [];
  for (const f of pool) {
    if (out.length >= limit) break;
    out.push(f.voicing);
  }
  return out;
}
function stringSubsets(n, min, m) {
  const out = [];
  const rest = [];
  for (let s = min + 1; s < n; s++) rest.push(s);
  const comb = (start, chosen) => {
    if (chosen.length === m - 1) {
      out.push([min, ...chosen]);
      return;
    }
    for (let i = start; i < n; i++) comb(i + 1, [...chosen, i]);
  };
  comb(min + 1, []);
  return out;
}
function intervalPermutations(count) {
  if (count <= 0) return [[]];
  const out = [];
  const arr = Array.from({ length: count }, (_, i) => i + 1);
  const permute = (k) => {
    if (k === count) {
      out.push([...arr]);
      return;
    }
    for (let i = k; i < count; i++) {
      [arr[k], arr[i]] = [arr[i], arr[k]];
      permute(k + 1);
      [arr[k], arr[i]] = [arr[i], arr[k]];
    }
  };
  permute(0);
  return out;
}
function voicingFrom(dots, rootLabel) {
  return { rootLabel, dots };
}
function complete(v, tuning) {
  return {
    ...v,
    dots: v.dots.map((d) => ({
      ...d,
      noteName: CHORD_NOTES[(tuning.notes[d.strIdx] + d.fret) % 12],
      midi: tuning.midiBase[d.strIdx] + d.fret
    }))
  };
}
function chordVoicings(tuningKey, spec, rootPc) {
  const tuning = TUNINGS[tuningKey];
  if (!tuning) return [];
  if (tuning.chordProfile) return instrumentVoicings(tuning, tuning.chordProfile, spec, rootPc);
  return deriveVoicings(tuning, spec).map((v) => transpose(v, tuning, rootPc)).filter((v) => v !== null);
}
function transpose(v, tuning, rootPc) {
  const rootDot = v.dots.find((d) => d.isRoot);
  if (!rootDot) return null;
  const curPc = (tuning.notes[rootDot.strIdx] + rootDot.fret) % 12;
  const shift = (rootPc - curPc + 12) % 12;
  const dots = v.dots.map((d) => {
    const fret = d.fret + shift;
    return {
      ...d,
      fret,
      noteName: CHORD_NOTES[(tuning.notes[d.strIdx] + fret) % 12],
      midi: tuning.midiBase[d.strIdx] + fret
    };
  });
  if (dots.some((d) => d.fret < 0 || d.fret > MAX_FRET)) return null;
  return {
    ...v,
    barres: v.barres?.map((b) => ({ ...b, fret: b.fret + shift })),
    dots
  };
}
function chordField(type, field, lang) {
  const l = lang === "it" ? "it" : "en";
  return type[l][field] || type.en[field];
}
export {
  CHORD_NOTES,
  CHORD_TYPES,
  chordField,
  chordVoicings,
  deriveVoicings
};
