/* Build: TypeScript source → static site in dist/.
 *
 * - Transpiles src TS modules to dist/js as ESM (esbuild, target es2022).
 *   No bundling: the output module graph mirrors the source graph, exactly
 *   like the pre-refactor static site.
 * - Copies HTML, CSS, assets, manifest, robots, sitemap as-is.
 * - Bumps the service worker cache version so clients pick up the new build.
 */
import { build } from 'esbuild';
import { readdir, readFile, writeFile, stat, mkdir, rm } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const srcDir = path.join(root, 'src');
const outDir = path.join(root, 'dist');

async function walk(dir) {
  const out = [];
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const p = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...await walk(p));
    else out.push(p);
  }
  return out;
}

// 1. Clean output.
await rm(outDir, { recursive: true, force: true });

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

// 3. Copy static assets (everything except src/ and dev files).
const copyRoot = ['index.html', 'exercises.html', 'help.html', 'donate.html', 'contact.html',
  'manifest.json', 'robots.txt', 'sitemap.xml', 'CNAME'];
const copyDirs = ['css', 'assets'];

for (const f of copyRoot) {
  if (existsSync(path.join(root, f))) {
    await mkdir(path.dirname(path.join(outDir, f)), { recursive: true });
    await writeFile(path.join(outDir, f), await readFile(path.join(root, f)));
  }
}
for (const d of copyDirs) {
  if (!existsSync(path.join(root, d))) continue;
  for (const f of await walk(path.join(root, d))) {
    const rel = path.relative(path.join(root, d), f);
    const dest = path.join(outDir, d, rel);
    await mkdir(path.dirname(dest), { recursive: true });
    await writeFile(dest, await readFile(f));
  }
}

// 4. Service worker: copy with a bumped cache version.
const swSrc = await readFile(path.join(root, 'sw.js'), 'utf8');
const bumped = swSrc.replace(
  /CACHE_NAME = 'bassmate-v2-(\d+)'/,
  (_, n) => `CACHE_NAME = 'bassmate-v2-${+n + 1}'`,
);
await writeFile(path.join(outDir, 'sw.js'), bumped);

// 5. Report.
const distFiles = await walk(outDir);
console.log(`build ok: ${tsFiles.length} TS modules → dist/js, ${distFiles.length} files in dist/`);
const swVersion = (await readFile(path.join(outDir, 'sw.js'), 'utf8')).match(/CACHE_NAME = '([^']+)'/)[1];
console.log(`service worker cache: ${swVersion}`);