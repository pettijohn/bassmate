/* =========================================================================
   CHORDS (UI) — sezione libreria accordi integrata nell'app.
   Griglia di diagrammi SVG nel tema corrente, filtri root/tipo/accordatura,
   audio. Tuning-driven: i diagrammi seguono state.tuning (condiviso con lo
   Studio) e supportano 4/5/6 corde.
   ========================================================================= */
import { state, set } from '../core/state.js';
import { t } from '../core/i18n.js';
import { TUNINGS } from '../core/theory.js';
import { CHORD_NOTES, CHORD_TYPES, chordVoicings, chordField } from '../core/chords.js';
import type { Tuning, DerivedVoicing } from '../core/types.js';
import { playSequence } from '../audio/synth.js';

let host;
let selType = 'all';

export function buildChords(sectionEl) {
  host = sectionEl;
  host.innerHTML = `
    <div style="margin-bottom:14px">
      <div class="head-eyebrow" data-i18n="chords_lib">Libreria accordi</div>
      <h2 style="font-size:clamp(22px,3vw,30px)" data-i18n="chords_title">Accordi</h2>
      <p class="muted" style="font-size:13px" data-i18n="chords_sub">Accordi per l'accordatura selezionata</p>
    </div>
    <div class="card card-pad" style="margin-bottom:16px">
      <div class="row" style="margin-bottom:10px">
        <span class="row-label" data-i18n="root_note">Nota</span>
        <div class="note-pills" id="chRoot"></div>
      </div>
      <div class="row" style="margin-bottom:10px">
        <span class="row-label" data-i18n="tuning">Accordatura</span>
        <div class="row" id="chTuning" style="flex-wrap:wrap;gap:6px"></div>
      </div>
      <div class="row">
        <span class="row-label" data-i18n="scale_chord">Tipo</span>
        <div class="row" id="chType"></div>
      </div>
    </div>
    <div class="legend" style="margin-bottom:12px">
      <div class="li"><span class="ld" style="background:var(--root-c)"></span><span data-i18n="chords_legend_root">Fondamentale</span></div>
      <div class="li"><span class="ld" style="background:var(--note-c)"></span><span data-i18n="chords_legend_interval">Intervallo</span></div>
      <div class="li"><span class="ld" style="border:2px solid var(--note-c)"></span><span data-i18n="chords_legend_open">Corda vuota</span></div>
      <div class="li"><span class="ld ch-mute-key">×</span><span data-i18n="chords_legend_muted">Corda mutata</span></div>
    </div>
    <div class="chord-grid" id="chGrid"></div>
  `;
  buildRoot();
  buildTuning();
  buildTypes();
  bind();
  renderChords();
}

function buildRoot() {
  const el = host.querySelector('#chRoot');
  el.innerHTML = '';
  CHORD_NOTES.forEach((n, i) => {
    const b = document.createElement('button');
    b.className = 'pill' + (i === +state.root ? ' on' : '');
    b.dataset.root = String(i); b.textContent = n;
    el.appendChild(b);
  });
}

/** Selettore accordatura: riusa state.tuning (condiviso con lo Studio). */
function buildTuning() {
  const el = host.querySelector('#chTuning');
  el.innerHTML = '';
  for (const [key, tn] of Object.entries(TUNINGS) as [string, Tuning][]) {
    const b = document.createElement('button');
    b.className = 'pill' + (key === state.tuning ? ' on' : '');
    b.dataset.tuning = key;
    b.textContent = tn.short;
    b.title = (tn[state.lang as 'it' | 'en'] || tn.en);
    el.appendChild(b);
  }
}

function buildTypes() {
  const el = host.querySelector('#chType');
  el.innerHTML = '';
  const all = document.createElement('button');
  all.className = 'pill' + (selType === 'all' ? ' on' : '');
  all.dataset.type = 'all'; all.textContent = state.lang === 'it' ? 'Tutti' : 'All';
  el.appendChild(all);
  CHORD_TYPES.forEach(ct => {
    const b = document.createElement('button');
    b.className = 'pill' + (selType === ct.id ? ' on' : '');
    b.dataset.type = ct.id;
    b.textContent = chordField(ct, 'name', state.lang) + (ct.symbol ? ` (${ct.symbol})` : '');
    el.appendChild(b);
  });
}

/** Riallinea root, accordatura e griglia (es. cambiati dallo Studio). */
export function refreshChords() {
  if (!host) return;
  buildRoot(); buildTuning(); renderChords();
}

function bind() {
  host.querySelector('#chRoot').addEventListener('click', e => {
    const b = (e.target as HTMLElement).closest<HTMLElement>('[data-root]'); if (!b) return;
    set({ root: +b.dataset.root });            // condiviso con lo Studio
    buildRoot(); renderChords();
  });
  host.querySelector('#chTuning').addEventListener('click', e => {
    const b = (e.target as HTMLElement).closest<HTMLElement>('[data-tuning]'); if (!b) return;
    set({ tuning: b.dataset.tuning });         // condiviso con lo Studio
    buildTuning(); renderChords();
  });
  host.querySelector('#chType').addEventListener('click', e => {
    const b = (e.target as HTMLElement).closest<HTMLElement>('[data-type]'); if (!b) return;
    selType = b.dataset.type; buildTypes(); renderChords();
  });
}

export function renderChords() {
  if (!host) return;
  const grid = host.querySelector('#chGrid');
  grid.innerHTML = '';
  const types = selType === 'all' ? CHORD_TYPES : CHORD_TYPES.filter(c => c.id === selType);
  const rootName = CHORD_NOTES[+state.root];
  const tuning = (TUNINGS as Record<string, Tuning>)[state.tuning];

  types.forEach(ct => {
    chordVoicings(state.tuning, ct, +state.root).forEach(v => {
      const card = document.createElement('button');
      card.className = 'chord-card';
      card.type = 'button';
      const addText = (className: string, text: string) => {
        const el = document.createElement('div');
        el.className = className;
        el.textContent = text;
        card.appendChild(el);
      };
      addText('card-name', `${rootName}${ct.symbol}`);
      addText('card-type', chordField(ct, 'name', state.lang));
      addText('card-pos', v.shapeName ? `${t('ch_on')} ${v.rootLabel} · ${v.shapeName}` : `${t('ch_on')} ${v.rootLabel}`);
      const diagram = document.createElement('div');
      diagram.className = 'card-svg';
      const svg = new DOMParser().parseFromString(buildSVG(v, tuning), 'image/svg+xml');
      diagram.appendChild(svg.documentElement);
      card.appendChild(diagram);
      addText('card-notes', v.dots.map(d => d.noteName).join(' · '));
      card.addEventListener('click', () => {
        const midis = v.dots.slice().sort((a, b) => a.midi - b.midi).map(d => d.midi);
        playSequence(midis, 0.12);
      });
      grid.appendChild(card);
    });
  });
  if (!grid.children.length) grid.innerHTML = `<div class="muted" style="grid-column:1/-1;text-align:center;padding:40px">—</div>`;
}

/* Diagramma accordo: n corde (4/5/6) dalla accordatura attiva.
   La corda più bassa (index 0) è la colonna più a sinistra, come da
   convenzione dei diagrammi; lo spessore diminuisce verso le corde acute.
   Le corde non suonate ricevono una × (cd-mute) sulla riga dei markers
   vuoti; le corde mutate non vengono ponticate da un cd-barre. */
export function buildSVG(v: DerivedVoicing, tuning: Tuning) {
  const n = tuning.strings;
  const X0 = 15, X1 = 78;
  const sx = (i: number) => n === 1 ? (X0 + X1) / 2 : X0 + (i * (X1 - X0)) / (n - 1);
  const sw = (i: number) => 3.5 - (i * 2.3) / Math.max(n - 1, 1);
  const NUT_Y = 32, FH = 20;
  const dots = v.dots;
  const fretted = dots.filter(d => d.fret > 0);
  const opened = dots.filter(d => d.fret === 0);
  const aFrets = fretted.map(d => d.fret);
  const minF = aFrets.length ? Math.min(...aFrets) : 1;
  const maxF = aFrets.length ? Math.max(...aFrets) : 1;
  let sf = minF;
  // Finestra adattativa: sempre ≥ 4 tasti, ma abbastanza alta da contenere
  // tutto lo span del voicing (nessun dot viene tagliato).
  const NF = Math.max(4, maxF - sf + 1);
  const showNut = sf === 1;

  let s = `<svg viewBox="-22 0 120 ${32 + NF * FH + 6}" xmlns="http://www.w3.org/2000/svg">`;
  for (let si = 0; si < n; si++)
    s += `<line x1="${sx(si)}" y1="${NUT_Y}" x2="${sx(si)}" y2="${NUT_Y + NF * FH}" class="cd-str" stroke-width="${sw(si).toFixed(2)}"/>`;
  for (let f = 0; f <= NF; f++) {
    const y = NUT_Y + f * FH, isNut = f === 0 && showNut;
    s += `<line x1="${sx(n - 1)}" y1="${y}" x2="${sx(0)}" y2="${y}" class="${isNut ? 'cd-nut' : 'cd-fret'}" stroke-width="${isNut ? 4 : 1}"/>`;
  }
  if (!showNut && aFrets.length)
    s += `<text x="-9" y="${NUT_Y + FH * .65}" text-anchor="middle" class="cd-pos" font-size="11">${sf}fr</text>`;
  for (let si = 0; si < n; si++)
    s += `<text x="${sx(si)}" y="${NUT_Y - 18}" text-anchor="middle" class="cd-txt" font-size="8">${tuning.labels[si] || ''}</text>`;
  for (const d of opened)
    s += `<circle class="${d.isRoot ? 'cd-ropen' : 'cd-iopen'}" cx="${sx(d.strIdx)}" cy="${NUT_Y - 8}" r="5"/>`;
  // × sulle corde non suonate, allineate alla riga dei marker vuoti
  const played = new Set(dots.map(d => d.strIdx));
  for (let si = 0; si < n; si++) {
    if (played.has(si)) continue;
    s += `<text class="cd-mute" x="${sx(si)}" y="${NUT_Y - 8}" dy="3.5" text-anchor="middle" font-size="10">×</text>`;
  }
  // Instrument templates can provide the actual fingering barres. Generic
  // voicings retain the old same-fret inference as a fallback.
  const barres = v.barres !== undefined ? v.barres : [];
  if (v.barres === undefined) {
    const byFret = new Map<number, number[]>();
    for (const d of fretted) {
      if (!byFret.has(d.fret)) byFret.set(d.fret, []);
      byFret.get(d.fret)!.push(d.strIdx);
    }
    for (const [fret, strs] of byFret) {
      strs.sort((a, b) => a - b);
      let start = 0;
      for (let i = 1; i <= strs.length; i++) {
        if (i < strs.length && strs[i] === strs[i - 1] + 1) continue;
        if (i - start >= 2) barres.push({ fret, fromStr: strs[start], toStr: strs[i - 1] });
        start = i;
      }
    }
  }
  for (const barre of barres) {
    const row = barre.fret - sf;
    if (row < 0 || row >= NF) continue;
    const y = NUT_Y + row * FH + FH / 2;
    const x1 = sx(barre.fromStr), x2 = sx(barre.toStr);
    s += `<rect class="cd-barre" x="${x1 - 10}" y="${y - 10}" width="${x2 - x1 + 20}" height="20" rx="10"/>`;
  }
  for (const d of fretted) {
    const row = d.fret - sf;
    if (row < 0 || row >= NF) continue;
    const x = sx(d.strIdx), y = NUT_Y + row * FH + FH / 2;
    s += `<circle class="${d.isRoot ? 'cd-rdot' : 'cd-idot'}" cx="${x}" cy="${y}" r="9"/>`;
    s += `<text class="cd-lbl" x="${x}" y="${y + 3.5}" text-anchor="middle">${d.deg}</text>`;
  }
  return s + '</svg>';
}