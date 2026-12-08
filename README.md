# T3 Code parser benchmark

Measure the time to parse 8,662 tracked JavaScript, TypeScript and JSX/TSX files from [T3 Code](https://github.com/pingdotgg/t3code/tree/3e9ce2748b9bccd10cd839a2ccbf1d28728054cd) into JavaScript-accessible syntax trees. The corpus includes tests, declarations and generated code. The vendored projects under `.repos/` are excluded.

[![Replay of seven parser configurations processing the T3 Code corpus](video/parser-race.webp)](video/parser-race.mp4)

[Download the square video for X](https://raw.githubusercontent.com/chenjiahan/js-parser-benchmark-t3code/main/video/parser-race-x.mp4) · [Download the widescreen video](https://raw.githubusercontent.com/chenjiahan/js-parser-benchmark-t3code/main/video/parser-race.mp4) · [Remotion source](video/)

## CI results

GitHub Actions on Ubuntu 24.04 x64, AMD EPYC 9V45, Node.js 24.19.0. Each time is the median of five full passes over 89.9 MiB.

| Package | Version | Median | Files parsed |
| --- | --- | ---: | ---: |
| @swc-next/parser | 0.10.0 | 1.528 s | 8,662 / 8,662 |
| yuku | 0.30.1 | 1.565 s | 8,662 / 8,662 |
| oxc-parser (raw transfer) | 0.162.0 | 1.766 s | 8,662 / 8,662 |
| @babel/parser | 8.1.5 | 4.878 s | 8,662 / 8,662 |
| oxc-parser (default) | 0.162.0 | 6.859 s | 8,662 / 8,662 |
| @swc/core | 1.16.30 | 8.228 s | 8,662 / 8,662 |
| acorn + @sveltejs/acorn-typescript | 8.19.0 + 1.0.13 | 16.395 s | 8,656 / 8,662 |

Acorn with its TypeScript plugin rejected five TSX files containing generic arrow functions and one TS file using a const type parameter. Its elapsed time includes those six failed attempts.

[CI run and all five passes](https://github.com/chenjiahan/js-parser-benchmark-t3code/actions/runs/48017854742) · [Median traces and package versions](data/2026-12-08/summary.json)

## Reproduce

Use Node.js 24.19.0 on a 64-bit system supported by Oxc raw transfer.

```sh
git init corpus
git -C corpus remote add origin https://github.com/pingdotgg/t3code.git
git -C corpus fetch --depth=1 origin 3e9ce2748b9bccd10cd839a2ccbf1d28728054cd
git -C corpus checkout --detach FETCH_HEAD
npm ci
npm run bench
```

Each parser processes the same sorted paths synchronously. Each measured pass starts a fresh Node process, preloads the sources, warms up on 128 evenly spaced files, and runs GC before starting the clock. Five rounds rotate the parser order on a single runner. Timing includes the JS API call, checking diagnostics and consuming the program body, including lazy AST decoding. Package imports, disk reads, warm-up, and result serialization happen outside the timer. Each parser uses its own AST format. The benchmark measures parsing, without type checking or traversing the resulting tree.

Acorn uses the Svelte TypeScript plugin for TS/TSX and declaration syntax, with locations enabled as required by the plugin. Oxc default and eager raw transfer use identical options except for `experimentalRawTransfer`. The latter requires native support. Both modes must report the same successful files and top-level statement count. Declaration files use module grammar so ambient exports work in .d.cts. Other explicit CommonJS extensions use CommonJS mode. The remaining files use module mode. Decorators are enabled for the decorated Nitro declarations. Yuku uses the maintained yuku package.

The [Actions workflow](../../actions/workflows/bench.yml) publishes a job summary and a `parser-results` artifact. Its `summary.json` points to each median pass, `files.json` lists the paths in processing order, and each pass includes cumulative milliseconds after every file, plus the indices, paths and messages for failures. An unsuccessful attempt advances the attempted-file count only. Only parsers that succeed on every file qualify for the full-corpus ranking.

## Render the animation

The video shows the first eight seconds of the median passes in real time. Unfinished bars stop at their measured file counts at the cutoff. Each bar counts files processed, including attempts that reported a diagnostic. Each elapsed time freezes at the end of the median pass.

```sh
cd video
npm ci
npm run render      # 1920 × 1080, 60 fps
npm run render:x    # 1200 × 1200, 30 fps
```

Run `npm run studio` inside `video/` to preview or scrub the composition.
