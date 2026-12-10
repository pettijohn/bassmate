/* =========================================================================
   APP — bootstrap. Monta header, Studio (sidebar/head/pannelli), transport
   e fretboard; collega lo stato al rendering reattivo. I tool si registrano
   in NAV.
   ========================================================================= */
import { state, set, subscribe } from './core/state.js';
import { t, applyI18n } from './core/i18n.js';
import { SCALES, BOX, FRETS } from './core/theory.js';
import { playSequence } from './audio/synth.js';
import { buildStudio, refreshStudio, syncActive } from './ui/controls.js';
import { buildTransport } from './ui/transport.js';
import { icon } from './ui/icons.js';
import { renderFretboard } from './ui/fretboard.js';
import { buildChords, refreshChords } from './tools/chords.js';
import { buildMetro } from './ui/metro.js';
import { buildQuiz } from './tools/quiz.js';
import { buildGrids } from './ui/grids.js';
import { buildTuner, stopTuner } from './tools/tuner.js';
import { buildGrooveTrainer, stopGrooveTrainer } from './tools/grooveTrainer.js';

const NAV = [
  { id: 'studio', i18n: 'studio', icon: 'studio', ready: true },
  { id: 'chords', i18n: 'chords', icon: 'chords', ready: true },
  { id: 'metro',  i18n: 'metro',  icon: 'metro', ready: true },
  { id: 'groove', i18n: 'groove_trainer', icon: 'groove', ready: true },
  { id: 'tuner',  i18n: 'tuner',  icon: 'tuner', ready: true },
  { id: 'quiz',   i18n: 'quiz',   icon: 'quiz', ready: true },
  { id: 'grids',  i18n: 'grids',  icon: 'grids', ready: true },
];

const $ = sel => document.querySelector(sel);
let chordsBuilt = false;
let metroBuilt = false;
let grooveBuilt = false;
let tunerBuilt = false;
let quizBuilt = false;
let gridsBuilt = false;

function buildNav() {
  const nav = $('#navTabs'), bar = $('#tabbar');
  nav.innerHTML = ''; bar.innerHTML = '';
  NAV.forEach(item => {
    const label = t(item.i18n);
    const active = item.id === state.activeView;
    const top = document.createElement('button');
    top.className = 'pill' + (active ? ' on' : '');
    top.dataset.view = item.id; top.textContent = label;
    if (!item.ready) { top.disabled = true; (top.style as any).opacity = .4; top.title = 'Presto'; }
    nav.appendChild(top);

    const bt = document.createElement('button');
    bt.className = active ? 'on' : '';
    bt.dataset.view = item.id;
    bt.innerHTML = `<span class="ic">${icon(item.icon, 22)}</span><span>${label}</span>`;
    if (!item.ready) (bt.style as any).opacity = .4;
    bar.appendChild(bt);
  });
}

function switchView(id) {
  const item = NAV.find(n => n.id === id);
  if (!item || !item.ready) return;
  if (state.activeView === 'tuner' && id !== 'tuner') stopTuner();
  if (state.activeView === 'groove' && id !== 'groove') stopGrooveTrainer();
  state.activeView = id;
  document.querySelectorAll('.view-section').forEach(s => s.classList.toggle('active', s.id === id));
  document.querySelectorAll<HTMLElement>('[data-view]').forEach(b => b.classList.toggle('on', b.dataset.view === id));
  if (id === 'chords' && !chordsBuilt) { buildChords($('#chords')); chordsBuilt = true; }
  if (id === 'metro' && !metroBuilt) { buildMetro($('#metro')); metroBuilt = true; }
  if (id === 'groove' && !grooveBuilt) { buildGrooveTrainer($('#groove')); grooveBuilt = true; }
  if (id === 'tuner' && !tunerBuilt) { buildTuner($('#tuner')); tunerBuilt = true; }
  if (id === 'quiz' && !quizBuilt) { buildQuiz($('#quiz')); quizBuilt = true; }
  if (id === 'grids' && !gridsBuilt) { buildGrids($('#grids')); gridsBuilt = true; }
}

/* ---------- tema ---------- */
function applyTheme() {
  const root = document.documentElement;
  if (state.theme === 'auto') root.removeAttribute('data-theme');
  else root.setAttribute('data-theme', state.theme);
  $('#themeBtn').innerHTML = icon(state.theme === 'auto' ? 'theme-auto' : state.theme === 'dark' ? 'theme-dark' : 'theme-light');
}
function cycleTheme() {
  const order = ['auto', 'dark', 'light'];
  set({ theme: order[(order.indexOf(state.theme) + 1) % 3] });
  applyTheme();
}

function syncAudioBtn() {
  const b = $('#audioBtn');
  b.innerHTML = icon(state.audio ? 'audio-on' : 'audio-off');
  b.setAttribute('aria-pressed', String(state.audio));
}
function buildHeaderIcons() {
  $('#exercisesBtn').innerHTML = icon('exercises');
  $('#helpBtn').innerHTML = icon('help');
  $('#donateBtn').innerHTML = icon('donate');
}
function syncSeg(id, val) { document.querySelectorAll<HTMLElement>(`#${id} button`).forEach(b => b.classList.toggle('on', b.dataset.v === val)); }

function syncPosBar() {
  const show = state.view === 'box';
  $('#posbar').classList.toggle('hide', !show);
  if (show) $('#posTxt').textContent = `${t('position')}: ${state.boxStart}–${state.boxStart + BOX - 1}`;
}

function playScale() {
  const rootMidi = 36 + (+state.root);
  const iv = SCALES[state.scale].iv;
  const asc = [...iv.map(i => rootMidi + i), rootMidi + 12];
  const seq = [...asc, ...asc.slice(0, -1).reverse()];
  playSequence(seq, 0.3);
}

function renderAll() {
  refreshStudio();
  renderFretboard($('#fretboard'));
  syncPosBar();
}

function init() {
  buildNav();
  buildHeaderIcons();
  buildStudio();
  buildTransport();
  applyI18n();
  applyTheme();
  syncAudioBtn();
  syncSeg('modeSeg', state.mode);
  syncSeg('langSeg', state.lang);
  document.documentElement.setAttribute('data-mode', state.mode);
  renderAll();
  if (state.activeView && state.activeView !== 'studio') {
    switchView(state.activeView);
  }

  $('#navTabs').addEventListener('click', e => { const b = e.target.closest('[data-view]'); if (b) switchView(b.dataset.view); });
  $('#tabbar').addEventListener('click', e => { const b = e.target.closest('[data-view]'); if (b) switchView(b.dataset.view); });

  $('#themeBtn').addEventListener('click', cycleTheme);
  $('#audioBtn').addEventListener('click', () => { set({ audio: !state.audio }); syncAudioBtn(); });
  $('#modeSeg').addEventListener('click', e => {
    const b = e.target.closest('[data-v]'); if (!b) return;
    set({ mode: b.dataset.v });
    document.documentElement.setAttribute('data-mode', state.mode);
    syncSeg('modeSeg', state.mode); syncPosBar();
  });
  $('#langSeg').addEventListener('click', e => {
    const b = e.target.closest('[data-v]'); if (!b) return;
    set({ lang: b.dataset.v });
    syncSeg('langSeg', state.lang);
    buildNav(); buildStudio(); buildTransport(); applyI18n(); renderAll();
    if (chordsBuilt) buildChords($('#chords'));
    if (metroBuilt) buildMetro($('#metro'));
    if (grooveBuilt) buildGrooveTrainer($('#groove'));
    if (tunerBuilt) buildTuner($('#tuner'));
    if (quizBuilt) buildQuiz($('#quiz'));
    if (gridsBuilt) buildGrids($('#grids'));
  });

  $('#posPrev').addEventListener('click', () => set({ boxStart: Math.max(0, state.boxStart - 1) }));
  $('#posNext').addEventListener('click', () => set({ boxStart: Math.min(FRETS - BOX, state.boxStart + 1) }));

  window.addEventListener('bm:play-scale', playScale);
  window.addEventListener('keydown', e => {
    if ((e.target as HTMLElement).matches('input, select, textarea')) return;
    if (e.key === 'ArrowRight') set({ root: (+state.root + 1) % 12 });
    else if (e.key === 'ArrowLeft') set({ root: (+state.root + 11) % 12 });
    else if (e.key === ' ') { e.preventDefault(); playScale(); }
  });

  subscribe((s, changed) => {
    if (changed.some(k => ['root', 'scale', 'tuning', 'label', 'view', 'hand', 'boxStart', 'genre'].includes(k))) {
      renderAll();
    }
    if (chordsBuilt && changed.some(k => k === 'root' || k === 'tuning')) refreshChords();
  });
}

/* ---------- PWA: service worker + banner aggiornamento ---------- */
function registerSW() {
  if (!('serviceWorker' in navigator)) return;
  navigator.serviceWorker.register('sw.js').then(reg => {
    reg.addEventListener('updatefound', () => {
      const nw = reg.installing;
      nw && nw.addEventListener('statechange', () => {
        if (nw.state === 'installed' && navigator.serviceWorker.controller) showUpdateBanner(reg);
      });
    });
  }).catch(() => {});
  let reloaded = false;
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (reloaded) return; reloaded = true; window.location.reload();
  });
}
function showUpdateBanner(reg) {
  if (document.getElementById('swBanner')) return;
  const b = document.createElement('div');
  b.id = 'swBanner'; b.className = 'sw-banner';
  b.innerHTML = `<span>${t('sw_update')}</span><button class="pill on" id="swUpd">${t('sw_update_btn')}</button>`;
  document.body.appendChild(b);
  b.querySelector('#swUpd').addEventListener('click', () => reg.waiting && reg.waiting.postMessage({ type: 'SKIP_WAITING' }));
}

document.addEventListener('DOMContentLoaded', () => { init(); registerSW(); });
