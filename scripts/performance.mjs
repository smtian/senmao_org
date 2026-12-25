import { spawnSync } from 'node:child_process';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';

const cases = [
  ['home', '/', 85], ['desktop', '/', 90],
  ...['research', 'publications', 'blog', 'lab', 'cv', 'contact'].map(name => [name, '/' + name + '/', 95]),
];
const out = '.release/reports';
const median = values => [...values].sort((a,b) => a-b)[1];

export function auditPerformance(base) {
  mkdirSync(out, {recursive:true});
  const summary = [];
  for (const [name, route, minimum] of cases) {
    const runs = [];
    for (let n = 1; n <= 3; n++) {
      const path = `${out}/${name}-${n}.json`;
      const result = spawnSync(process.execPath, [
        'node_modules/lighthouse/cli/index.js', base + route,
        '--chrome-flags=--headless --disable-extensions', '--quiet',
        '--only-categories=performance,accessibility,best-practices,seo',
        '--output=json', '--output-path=' + path,
        ...(name === 'desktop' ? ['--preset=desktop'] : []),
      ], {stdio:'inherit', timeout:150000});
      if (result.status !== 0) throw result.error ?? Error('Lighthouse failed for ' + route);
      const report = JSON.parse(readFileSync(path, 'utf8'));
      const metric = id => report.audits[id].numericValue;
      const score = report.categories.performance.score;
      if (report.runtimeError || report.finalDisplayedUrl !== base + route ||
          !Number.isFinite(score) || !Number.isFinite(metric('cumulative-layout-shift'))) {
        throw Error('Invalid Lighthouse result: ' + path);
      }
      runs.push({score: Math.round(100 * score), cls: metric('cumulative-layout-shift'),
        lcp: Math.round(metric('largest-contentful-paint')), tbt: Math.round(metric('total-blocking-time'))});
      console.log(name, n, runs.at(-1));
    }
    const score = median(runs.map(r => r.score));
    const cls = median(runs.map(r => r.cls));
    summary.push({name, score, minimum, cls, passed: score >= minimum && cls < 0.05, runs});
    writeFileSync(out + '/summary.json', JSON.stringify(summary, null, 2));
  }
  console.table(summary.map(({runs,...item}) => item));
  if (summary.some(item => !item.passed)) throw Error('Lighthouse budget exceeded');
}
