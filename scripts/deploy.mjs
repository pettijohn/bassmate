/* Publish the built static site through the sibling gh-pages worktree. */
import { cp, readdir, rm, stat, writeFile } from 'node:fs/promises';
import { execFileSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const distDir = path.join(root, 'dist');
const pagesDir = path.resolve(root, '../bassmate-pages');
const push = process.argv.includes('--push');

function git(args, options = {}) {
  return execFileSync('git', args, {
    cwd: root,
    encoding: 'utf8',
    stdio: options.capture ? ['ignore', 'pipe', 'pipe'] : 'inherit',
  });
}

async function requireDirectory(dir, label) {
  try {
    if ((await stat(dir)).isDirectory()) return;
  } catch {
    // Report the more useful error below.
  }
  throw new Error(`${label} does not exist: ${dir}`);
}

await requireDirectory(pagesDir, 'gh-pages worktree');
const branch = git(['-C', pagesDir, 'branch', '--show-current'], { capture: true }).trim();
if (branch !== 'gh-pages') {
  throw new Error(`Expected ${pagesDir} to be on gh-pages, found ${branch || '(detached HEAD)'}`);
}

// Build before touching the publishing worktree. A failed build leaves the
// currently deployed branch intact.
execFileSync(process.execPath, [path.join(root, 'scripts/build.mjs')], {
  cwd: root,
  stdio: 'inherit',
});
await requireDirectory(distDir, 'build output');

// A linked worktree stores its Git metadata in a .git file. Preserve it and
// replace every published file with the exact contents of dist/.
for (const entry of await readdir(pagesDir)) {
  if (entry === '.git') continue;
  await rm(path.join(pagesDir, entry), { recursive: true, force: true });
}
for (const entry of await readdir(distDir)) {
  await cp(path.join(distDir, entry), path.join(pagesDir, entry), { recursive: true });
}
await writeFile(path.join(pagesDir, '.nojekyll'), '');

git(['-C', pagesDir, 'add', '--all']);
const status = git(['-C', pagesDir, 'status', '--porcelain'], { capture: true }).trim();
if (status) {
  const sourceRevision = git(['rev-parse', '--short', 'HEAD'], { capture: true }).trim();
  git(['-C', pagesDir, 'commit', '-m', `Deploy ${sourceRevision}`]);
} else {
  console.log('gh-pages is already up to date.');
}

if (push) {
  git(['-C', pagesDir, 'push', '--set-upstream', 'origin', 'gh-pages']);
  console.log(`Published ${pagesDir} to origin/gh-pages.`);
} else {
  console.log(`Published locally to ${pagesDir}.`);
}
