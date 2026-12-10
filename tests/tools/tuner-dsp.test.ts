import { describe, it, expect } from 'vitest';
import { autoCorrelate, freqToNoteInfo } from '../../src/tools/tuner.js';

/**
 * DSP pure functions. autoCorrelate works on a Float32 buffer; we synthesize
 * sine waves at known frequencies and assert detection. freqToNoteInfo maps
 * frequency → note name/cents/octave against A4=440.
 */

function sine(freq: number, sampleRate: number, n: number): Float32Array {
  const buf = new Float32Array(n);
  for (let i = 0; i < n; i++) buf[i] = Math.sin((2 * Math.PI * freq * i) / sampleRate);
  return buf;
}

describe('autoCorrelate', () => {
  const sr = 8192; // power-of-two, matches the app's tuner fftSize scale
  const N = 4096;

  it.each([98.0, 146.83, 196.0, 220.0])( 'detects a clean sine at %g Hz within 2 Hz', (freq) => {
    const detected = autoCorrelate(sine(freq, sr, N), sr);
    expect(Math.abs(detected - freq)).toBeLessThan(2);
  });

  it('returns <= 0 for near-silence', () => {
    const silence = new Float32Array(N);
    expect(autoCorrelate(silence, sr)).toBeLessThanOrEqual(0);
  });
});

describe('freqToNoteInfo', () => {
  it('A4 = 440 Hz maps to A, octave 4, 0 cents', () => {
    const info = freqToNoteInfo(440);
    expect(info.noteName).toBe('A');
    expect(info.octave).toBe(4);
    expect(Math.abs(info.cents)).toBeLessThanOrEqual(1);
  });

  it.each([
    [41.20, 'E', 1],   // E1
    [55.00, 'A', 1],   // A1
    [73.42, 'D', 2],   // D2
    [98.00, 'G', 2],   // G2
    [130.81, 'C', 3],  // C3
  ])('%j Hz ≈ %s%j', (freq, name, octave) => {
    const info = freqToNoteInfo(freq);
    expect(info.noteName).toBe(name);
    expect(info.octave).toBe(octave);
  });

  it('sharp cents sign follows detune direction', () => {
    // Slightly flat of A4 (436 Hz ≈ -16 cents)
    expect(freqToNoteInfo(436).cents).toBeLessThan(0);
    // Slightly sharp (444 Hz ≈ +16 cents)
    expect(freqToNoteInfo(444).cents).toBeGreaterThan(0);
  });
});