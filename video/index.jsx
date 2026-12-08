import React from 'react';
import { AbsoluteFill, Composition, registerRoot, useCurrentFrame, useVideoConfig } from 'remotion';
import '@fontsource/barlow/latin-600.css';
import '@fontsource/barlow-condensed/latin-700.css';
import '@fontsource/barlow-condensed/latin-800-italic.css';
import '@fontsource/ibm-plex-mono/latin-500.css';
import { lanes, lastFinish, completed, summary } from './race-data';
import './style.css';

const formatFiles = new Intl.NumberFormat('en-US');
const total = formatFiles.format(summary.files);
const playback = 2.4;

function Lane({ lane, ms }) {
  const processed = completed(lane.times, ms);
  const finished = processed === summary.files;
  const fraction = processed / summary.files;
  const flash = finished ? Math.max(0, 1 - (ms - lane.end) / 550) : 0;
  return (
    <div className="lane grid" style={{ '--ink': lane.color }}>
      <div className="package"><i className="lane-mark" />
        <div><strong>{lane.label}</strong><small>v{lane.version}</small></div>
      </div>
      <div className="track">
        <div className="fill" style={{ width: fraction * 100 + '%', opacity: processed ? 1 : 0 }}>
          <div className="tip" style={{ opacity: finished ? flash : 1 }} />
        </div>
        {flash > 0 && <div className="finish-flash" style={{ opacity: flash * 0.4 }} />}
      </div>
      <div className="count"><span>{formatFiles.format(processed)}</span><em> / {total}</em></div>
      <div className="result">
        {finished ? <strong>{(lane.end / 1000).toFixed(3)}<small> s</small></strong> : <span className="pending">—</span>}
      </div>
    </div>
  );
}

function ParserRace() {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const ms = Math.max(0, Math.min(lastFinish, (frame / fps - 0.5) * 1000 * playback));
  const time = (ms / 1000).toFixed(3);
  return (
    <AbsoluteFill className="scene">
      <div className="horizon" />
      <main>
        <header>
          <div className="heading">
            <div className="kicker"><i /><i /><i /><span>JS PARSER BENCHMARK</span></div>
            <h1>Parsing <b>T3 Code</b></h1>
            <div className="corpus"><strong>{total}</strong> source files <i/> {(summary.bytes / 2 ** 20).toFixed(1)} MiB <i/> JS · TS · TSX</div>
          </div>
          <div className="clock">
            <div className="clock-label"><span>BENCHMARK CLOCK</span><span>{playback.toFixed(1)}× REPLAY</span></div>
            <div className="digits">{time.padStart(6, '0')}<small> s</small></div>
            <div className="time-axis">
              {lanes.map(lane => <i key={lane.name} style={{ left: (lane.end / lastFinish * 100) + '%', backgroundColor: ms >= lane.end ? lane.color : '#5a6781' }} />)}
              <div style={{ width: (ms / lastFinish * 100) + '%' }} />
            </div>
          </div>
        </header>
        <section>
          <div className="legend grid">
            <span>Package</span>
            <div className="scale"><span>0%</span><span>25</span><span>50</span><span>75</span><span>100%</span></div>
            <span>Files processed</span><span>Elapsed</span>
          </div>
          <div className="lanes">{lanes.map(lane => <Lane key={lane.name} lane={lane} ms={ms} />)}</div>
        </section>
        <footer>
          <span><i className="ci-icon"/>GitHub Actions <b> / </b> Linux x64 <b> / </b> Node {summary.node.slice(1)}</span>
          <span>Median of 5 runs <b> / </b> t3code@{summary.revision.slice(0, 7)}</span>
        </footer>
      </main>
    </AbsoluteFill>
  );
}

const Root = () => <Composition id="ParserRace" component={ParserRace} width={1920} height={1080} fps={60} durationInFrames={570} />;
registerRoot(Root);
