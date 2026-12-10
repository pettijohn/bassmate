/* Runs the baseline fixture generator and writes tests/fixtures/baseline.json.
 * Usage: node scripts/gen-baseline.mjs [--check]
 *   --check  regenerate and compare against the existing fixture; exit 1 if
 *            the computed baseline changed (i.e. behavior drifted).
 */
import { build } from 'esbuild';
import { pathToFileURL } from 'node:url';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { readFile, writeFile, mkdir } from 'node:fs/promises';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const res = await build({
  entryPoints: [path.join(root, 'scripts', 'gen-baseline-entry.ts')],
  bundle: true,
  format: 'esm',
  platform: 'node',
  target: 'node22',
  write: false,
});
const tmp = path.join(root, '.cache', 'gen-baseline.bundle.mjs');
await mkdir(path.dirname(tmp), { recursive: true });
await writeFile(tmp, res.outputFiles[0].text);
const { generateBaseline } = await import(pathToFileURL(tmp).href);

const fresh = JSON.stringify(generateBaseline(), null, 1) + '\n';
const dest = path.join(root, 'tests', 'fixtures', 'baseline.json');

if (process.argv.includes('--check')) {
  let existing = '';
  try { existing = await readFile(dest, 'utf8'); } catch { /* missing */ }
  // The fixture's tunings/fretMatrix sections are frozen pre-flip records and
  // intentionally differ after step 5 (exact reversal). Drift checking covers
  // the behaviorally-neutral parts: chord math and chord data.
  const pick = (s) => {
    try {
      const j = JSON.parse(s);
      return JSON.stringify({ computeDots: j.computeDots, chordOpen: j.chordOpen, chordMidi: j.chordMidi });
    } catch { return undefined; }
  };
  const a = pick(existing), b = pick(fresh);
  if (a === undefined || b === undefined) {
    console.error('BASELINE DRIFT: fixture or generated output failed to parse');
    process.exit(1);
  }
  if (a === b) {
    console.log('chord baseline unchanged: computeDots/chord data match the step-4 fixture');
  } else {
    console.error('BASELINE DRIFT: chord computation differs from tests/fixtures/baseline.json');
    process.exit(1);
  }
} else {
  await mkdir(path.dirname(dest), { recursive: true });
  await writeFile(dest, fresh);
  console.log('baseline written to tests/fixtures/baseline.json');
}