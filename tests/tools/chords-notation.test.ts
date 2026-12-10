import { describe, it, expect } from 'vitest';
import { buildSVG } from '../../src/tools/chords.js';
import { TUNINGS } from '../../src/core/theory.js';
import { chordVoicings, CHORD_TYPES } from '../../src/core/chords.js';
import type { DerivedVoicing } from '../../src/core/types.js';

/**
 * Notation tests (jsdom): mute markers (×) on unplayed strings, hollow
 * open markers kept, and cd-barre rects behind contiguous same-fret runs.
 */

function parse(svg: string): Document {
  return new DOMParser().parseFromString(svg, 'image/svg+xml');
}

const dot = (strIdx: number, fret: number, deg: string, isRoot = false) =>
  ({ strIdx, fret, deg, isRoot, noteName: '', midi: 0 });

const viola = TUNINGS['viola-4'] as any;
const nstd6 = TUNINGS['nstd-6'] as any;

describe('chord diagram notation', () => {
  it('viola-4 open C major shows × above the unplayed 4th string, aligned with the open-marker row', () => {
    const major = CHORD_TYPES.find(c => c.id === 'major')!;
    const vs = chordVoicings('viola-4', major, 0);
    const v = vs.find(v => v.dots[0].strIdx === 0 && v.dots[0].fret === 0);
    expect(v).toBeDefined();
    const doc = parse(buildSVG(v, viola));
    const mutes = [...doc.querySelectorAll('.cd-mute')];
    expect(mutes.length).toBe(1); // string 3 (A) is not played
    expect(mutes[0].textContent).toBe('×');
    // aligned with the hollow open-marker row at NUT_Y - 8 = 24
    const openCircles = [...doc.querySelectorAll('.cd-ropen, .cd-iopen')];
    expect(openCircles.length).toBe(2); // C3 and G3 open; E4 is fretted
    for (const c of openCircles) expect(c.getAttribute('cy')).toBe('24');
    expect(mutes[0].getAttribute('y')).toBe('24');
    // × sits over the unplayed string column (sx(3)), not over a played string
    expect(mutes[0].getAttribute('x')).toBe(String(15 + (3 * 63) / 3));
  });

  it('every unplayed string gets exactly one × and played strings get none', () => {
    const v: DerivedVoicing = {
      rootLabel: 'E',
      dots: [dot(0, 0, 'R', true), dot(2, 2, '5'), dot(3, 3, '8')],
    };
    const doc = parse(buildSVG(v, nstd6));
    const mutes = [...doc.querySelectorAll('.cd-mute')].map(m => m.getAttribute('x'));
    const sx = (i: number) => 15 + (i * 63) / 5;
    expect(mutes).toEqual([String(sx(1)), String(sx(4)), String(sx(5))]);
  });

  it('draws one rounded cd-barre behind a run of ≥2 contiguous strings at the same positive fret', () => {
    const v: DerivedVoicing = {
      rootLabel: 'E',
      dots: [dot(0, 3, 'R', true), dot(1, 5, '5'), dot(2, 5, '8')],
    };
    const doc = parse(buildSVG(v, nstd6));
    const barres = [...doc.querySelectorAll('.cd-barre')];
    expect(barres.length).toBe(1);
    const rect = barres[0];
    expect(rect.getAttribute('rx')).toBeTruthy();
    // spans strings 1..2 (never the root string 0 at a different fret)
    const x = parseFloat(rect.getAttribute('x')!);
    const w = parseFloat(rect.getAttribute('width')!);
    expect(x).toBeLessThanOrEqual(sxOf(1, 6));
    expect(x + w).toBeGreaterThanOrEqual(sxOf(2, 6));
    expect(x).toBeGreaterThan(sxOf(0, 6));
    // drawn behind the dots: barre appears before the circles in document order
    const all = [...doc.querySelectorAll('rect.cd-barre, circle')];
    const firstCircle = all.findIndex(el => el.tagName === 'circle');
    expect(all.indexOf(rect as any)).toBeLessThan(firstCircle);
  });

  it('does not bridge a gap: same fret on non-contiguous strings gets no barre', () => {
    const v: DerivedVoicing = {
      rootLabel: 'E',
      dots: [dot(1, 5, 'R', true), dot(3, 5, '5')], // string 2 unplayed between them
    };
    const doc = parse(buildSVG(v, nstd6));
    expect(doc.querySelectorAll('.cd-barre').length).toBe(0);
    expect(doc.querySelectorAll('.cd-mute').length).toBeGreaterThan(0);
  });

  it('does not draw a barre across open strings', () => {
    const v: DerivedVoicing = {
      rootLabel: 'E',
      dots: [dot(0, 0, 'R', true), dot(1, 2, '5'), dot(2, 2, '8')],
    };
    const doc = parse(buildSVG(v, nstd6));
    const barres = [...doc.querySelectorAll('.cd-barre')];
    expect(barres.length).toBe(1);
    // barre covers strings 1..2 only, not the open root string 0
    const x = parseFloat(barres[0].getAttribute('x')!);
    expect(x).toBeGreaterThan(sxOf(0, 6));
    expect(doc.querySelectorAll('.cd-ropen').length).toBe(1);
  });

  it('keeps hollow open markers for open strings', () => {
    const v: DerivedVoicing = {
      rootLabel: 'E',
      dots: [dot(0, 0, 'R', true)],
    };
    const doc = parse(buildSVG(v, nstd6));
    const open = doc.querySelector('.cd-ropen');
    expect(open).not.toBeNull();
    expect(open!.getAttribute('fill')).toBeNull(); // CSS sets fill:none (hollow)
    expect(open!.tagName).toBe('circle');
  });
});

function sxOf(i: number, n: number): number {
  return 15 + (i * 63) / (n - 1);
}