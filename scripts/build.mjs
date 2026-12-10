/* Build: TypeScript source and static inputs → dist/ or --out <directory>.
 *
 * - Transpiles src TypeScript modules to the output js/ directory as ESM.
 * - Copies src/static/ to the output root.
 * - Processes the service worker cache name from the built content.
 */
import { build } from 'esbuild';
import { createHash } from 'node:crypto';
import { readdir, readFile, writeFile, stat, mkdir, rm } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const srcDir = path.join(root, 'src');
const staticSrcDir = path.join(srcDir, 'static');
const outIndex = process.argv.indexOf('--out');
if (outIndex >= 0 && !process.argv[outIndex + 1]) throw new Error('--out requires a directory');
const customOut = outIndex >= 0;
const outDir = customOut ? path.resolve(root, process.argv[outIndex + 1]) : path.join(root, 'dist');

async function walk(dir) {
  const out = [];
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const p = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...await walk(p));
    else out.push(p);
  }
  return out;
}

const outputFiles = async () => (await walk(outDir)).filter(f => f !== path.join(outDir, '.git'));

// 1. Clean output. A custom destination must already exist. Preserve its
// linked-worktree .git file when the destination is the gh-pages worktree.
if (customOut) {
  if (!existsSync(outDir) || !(await stat(outDir)).isDirectory())
    throw new Error(`output directory does not exist: ${outDir}`);
  for (const entry of await readdir(outDir)) {
    if (entry === '.git') continue;
    await rm(path.join(outDir, entry), { recursive: true, force: true });
  }
} else {
  await rm(outDir, { recursive: true, force: true });
}

// 2. Transpile TS → JS (per-file, ESM, no bundling).
const tsFiles = (await walk(srcDir)).filter(f => f.endsWith('.ts') && !f.endsWith('.d.ts'));
await build({
  entryPoints: tsFiles.map(f => path.relative(root, f)),
  outbase: 'src',
  outdir: path.join(outDir, 'js'),
  format: 'esm',
  target: 'es2022',
  platform: 'browser',
  bundle: false,
  sourcemap: false,
  logLevel: 'warning',
});

// 3. Copy every static input. The build deliberately has no list of pages,
//    assets, and site metadata to keep in sync.
for (const f of await walk(staticSrcDir)) {
  const rel = path.relative(staticSrcDir, f);
  const dest = path.join(outDir, rel);
  await mkdir(path.dirname(dest), { recursive: true });
  await writeFile(dest, await readFile(f));
}

// 4. Give the copied service worker a content-derived cache name.
const swSource = path.join(staticSrcDir, 'sw.js');
const swSrc = await readFile(swSource, 'utf8');
const contentHash = createHash('sha256');
for (const f of (await outputFiles()).sort()) {
  if (f === path.join(outDir, 'sw.js')) continue;
  contentHash.update(path.relative(outDir, f));
  contentHash.update('\0');
  contentHash.update(await readFile(f));
}
const cacheName = `bassmate-v2-${contentHash.digest('hex').slice(0, 12)}`;
const versioned = swSrc.replace(/CACHE_NAME = '[^']+'/u, `CACHE_NAME = '${cacheName}'`);
if (versioned === swSrc) throw new Error('CACHE_NAME replacement failed: pattern not found in sw.js');
await writeFile(path.join(outDir, 'sw.js'), versioned);

const builtFiles = await outputFiles();
console.log(`build ok: ${tsFiles.length} TS modules → ${path.join(outDir, 'js')}, ${builtFiles.length} files in ${outDir}`);
const swVersion = (await readFile(path.join(outDir, 'sw.js'), 'utf8')).match(/CACHE_NAME = '([^']+)'/)[1];
console.log(`service worker cache: ${swVersion}`);