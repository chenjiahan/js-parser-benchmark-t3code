import summary from '../data/2026-12-08/summary.json';
import acorn from '../data/2026-12-08/acorn.json';
import babel from '../data/2026-12-08/babel-parser.json';
import oxcRaw from '../data/2026-12-08/oxc-parser-raw.json';
import oxc from '../data/2026-12-08/oxc-parser.json';
import swc from '../data/2026-12-08/swc-core.json';
import swcNext from '../data/2026-12-08/swc-next-parser.json';
import yuku from '../data/2026-12-08/yuku.json';

const styles = {
  [swcNext.name]: { trace: swcNext, color: '#bdfd78' },
  [yuku.name]: { trace: yuku, color: '#ffd495' },
  [oxcRaw.name]: { trace: oxcRaw, color: '#58ece4' },
  [babel.name]: { trace: babel, color: '#ffea73' },
  [oxc.name]: { trace: oxc, color: '#74bdff', label: 'oxc-parser (default)' },
  [swc.name]: { trace: swc, color: '#ccadff' },
  [acorn.name]: { trace: acorn, color: '#ff9e99', label: 'acorn + TS plugin' },
};

export { summary };
export const lanes = summary.rows.map(({ name, median }) => {
  const { trace, color, label = name } = styles[name];
  const pkg = name.split(' ')[0];
  const version = summary.versions[pkg];
  return { name, label, color, version, end: median.totalMs, times: trace.elapsedMs };
});

export const lastFinish = Math.max(...lanes.map(lane => lane.end));

// Number of completed attempts at a given instant, including ties.
export function completed(times, ms) {
  let lo = 0;
  let hi = times.length;
  while (lo < hi) {
    const mid = Math.floor((lo + hi) / 2);
    if (times[mid] <= ms) lo = mid + 1;
    else hi = mid;
  }
  return lo;
}
