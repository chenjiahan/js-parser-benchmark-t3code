import React from 'react';
import { AbsoluteFill, Composition, registerRoot, useCurrentFrame, useVideoConfig } from 'remotion';
import '@fontsource/barlow/latin-600.css';
import '@fontsource/barlow-condensed/latin-700.css';
import '@fontsource/barlow-condensed/latin-800-italic.css';
import '@fontsource/ibm-plex-mono/latin-500.css';
import { lanes, completed, summary } from './race-data';
import './style.css';

const formatFiles = new Intl.NumberFormat('en-US');
const total = formatFiles.format(summary.files);
const seconds = 8;
const fps = 60;
const cutoffMs = seconds * 1000;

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

function ParserRace({ square = false }) {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  // Include the exact cutoff in the closing frame.
  const ms = frame === durationInFrames - 1 ? cutoffMs : frame * 1000 / fps;
  return (
    <AbsoluteFill className={square ? "scene square" : "scene"}>
      <div className="horizon" />
      <main>
        <header>
          <div className="heading">
            <div className="kicker"><i /><i /><i /><span>npm parser benchmark / JavaScript API</span></div>
            <h1>Parsing <b>T3 Code</b></h1>
          </div>
          <div className="corpus">
            <div className="file-types">JS · TS · TSX</div>
            <div className="file-count"><strong>{total}</strong><span>source files</span></div>
          </div>
        </header>
        <section>
          <div className="legend grid">
            <span>npm package</span>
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

const Root = () => (
  <>
    <Composition id="ParserRace" component={ParserRace} width={1920} height={1080} fps={fps} durationInFrames={seconds * fps} />
    <Composition id="ParserRaceSquare" component={ParserRace} defaultProps={{ square: true }}
      width={1200} height={1200} fps={30} durationInFrames={seconds * 30} />
  </>
);
registerRoot(Root);
