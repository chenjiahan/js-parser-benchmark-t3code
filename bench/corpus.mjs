import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';

export const revision = '3e9ce2748b9bccd10cd839a2ccbf1d28728054cd';

function git(...args) {
  return execFileSync('git', ['-C', 'corpus', ...args], { encoding: 'utf8', maxBuffer: 32 << 20 });
}

export function listFiles() {
  if (git('rev-parse', 'HEAD').trim() !== revision || git('status', '--porcelain', '-uno').trim()) {
    throw new Error('The corpus must be a clean checkout of ' + revision);
  }
  const files = git('ls-files', '-z').split('\0').filter(path =>
    !path.startsWith('.repos/') && /\.(?:[cm]?[jt]s|[jt]sx)$/.test(path)
  ).sort();
  if (files.length !== 8662) throw new Error('Unexpected corpus size: ' + files.length);
  return files;
}

export function loadFile(path) {
  let lang = path.endsWith('sx') ? path.slice(-3) : path.endsWith('ts') ? 'ts' : 'js';
  if (/\.d\.[cm]?ts$/.test(path)) lang = 'dts';
  const sourceType = lang !== 'dts' && /\.c[jt]s$/.test(path) ? 'commonjs' : 'module';
  return { path, lang, sourceType, text: readFileSync('corpus/' + path, 'utf8') };
}
