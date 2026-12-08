import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { appendFileSync, mkdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import os from 'node:os';
import { listFiles, revision } from './corpus.mjs';
import { names } from './parsers.mjs';

const paths = listFiles();
mkdirSync('results/passes', { recursive: true });
writeFileSync('results/files.json', JSON.stringify(paths));
const read = path => JSON.parse(readFileSync(path, 'utf8'));
const results = new Map(names.map(name => [name, []]));
for (let round = 0; round < 5; round++) {
  // Rotate the order; all parsers still run sequentially on the same host.
  for (let offset = 0; offset < names.length; offset++) {
    const id = (round + offset) % names.length;
    const name = names[id];
    const path = 'passes/' + id + '-' + (round + 1) + '.json';
    execFileSync(process.execPath, ['--expose-gc', 'bench/pass.mjs', name, 'results/' + path], { stdio: 'inherit' });
    const { totalMs, failures, statements } = read('results/' + path);
    const runs = results.get(name);
    if (runs.length) {
      assert.deepEqual(failures.map(f => f.index), runs[0].failedFiles);
      assert.equal(statements, runs[0].statements);
    }
    runs.push({ round: round + 1, totalMs, path, statements, failedFiles: failures.map(f => f.index) });
    console.log('Round', round + 1, name, (totalMs / 1000).toFixed(3) + 's,', failures.length, 'failed');
  }
}
const rows = Array.from(results, ([name, runs]) => {
  const median = runs.toSorted((a, b) => a.totalMs - b.totalMs)[2];
  return { name, passed: paths.length - median.failedFiles.length, median, runs };
});
const oxc = rows.filter(row => row.name.startsWith('oxc-parser'));
assert.deepEqual(oxc[0].median.failedFiles, oxc[1].median.failedFiles);
assert.equal(oxc[0].median.statements, oxc[1].median.statements);
rows.sort((a, b) => b.passed - a.passed || a.median.totalMs - b.median.totalMs);
const summary = {
  revision, files: paths.length, bytes: paths.reduce((n, path) => n + statSync('corpus/' + path).size, 0),
  versions: read('package.json').dependencies, node: process.version, platform: process.platform, arch: process.arch,
  cpu: os.cpus()[0].model, runnerImage: process.env.ImageVersion, runId: process.env.GITHUB_RUN_ID,
  benchmarkRevision: process.env.GITHUB_SHA, rows,
};
writeFileSync('results/summary.json', JSON.stringify(summary, null, 2));
const markdown = [
  '## T3 Code parser benchmark', '',
  paths.length + ' files · ' + summary.cpu + ' · ' + process.version + ' · median of five runs', '',
  '| Parser | Successful files | Median elapsed (s) |', '| --- | ---: | ---: |',
  ...rows.map(row => '| ' + row.name + ' | ' + row.passed + '/' + paths.length + ' | ' + (row.median.totalMs / 1000).toFixed(3) + ' |'),
  '', 'Partial runs include failed attempts and are excluded from the full-corpus ranking.', '',
].join('\n');
console.log(markdown);
if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, markdown);
