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
  if (existing === fresh) {
    console.log('baseline unchanged: behavior matches the step-4 fixture');
  } else {
    console.error('BASELINE DRIFT: computed fixture differs from tests/fixtures/baseline.json');
    process.exit(1);
  }
} else {
  await mkdir(path.dirname(dest), { recursive: true });
  await writeFile(dest, fresh);
  console.log('baseline written to tests/fixtures/baseline.json');
}