/**
 * Sestaví aplikaci a publikuje složku dist/ do větve gh-pages na GitHubu.
 * Spuštění: npm run deploy
 * Vyžaduje: git a přihlášené gh (gh auth login + gh auth setup-git) nebo uložené git přihlašovací údaje.
 */
import { execFileSync, execSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

function git(args, cwd = rootDir) {
  return execFileSync('git', args, { cwd, encoding: 'utf8' }).trim();
}

function gitInherit(args, cwd) {
  execFileSync('git', args, { cwd, stdio: 'inherit' });
}

let remoteUrl;
try {
  remoteUrl = git(['remote', 'get-url', 'origin']);
} catch {
  remoteUrl = 'https://github.com/devadev99/pocasi.git';
}

console.log('1/4 Sestavení produkční aplikace...');
execSync('npm run build', { cwd: rootDir, stdio: 'inherit' });

const distDir = path.join(rootDir, 'dist');
const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'pocasi-pages-'));

try {
  console.log('2/4 Příprava větve gh-pages...');
  fs.cpSync(distDir, tmpDir, { recursive: true });
  fs.writeFileSync(path.join(tmpDir, '.nojekyll'), '');

  gitInherit(['init', '-b', 'gh-pages'], tmpDir);
  gitInherit(['add', '-A'], tmpDir);
  gitInherit(
    ['commit', '-m', `Deploy GitHub Pages (${new Date().toISOString()})`],
    tmpDir,
  );

  console.log('3/4 Nahrání do origin gh-pages...');
  gitInherit(['push', '--force', remoteUrl, 'gh-pages:gh-pages'], tmpDir);

  console.log('4/4 Hotovo! Stránka se aktualizuje na: https://devadev99.github.io/pocasi/');
  console.log('(První publikace nebo změna obsahu může trvat GitHubu 1–2 minuty.)');
} finally {
  fs.rmSync(tmpDir, { recursive: true, force: true });
}
