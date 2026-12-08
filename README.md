# T3 Code parser benchmark

Measure the time to parse 8,662 tracked JavaScript, TypeScript and JSX/TSX files from [T3 Code](https://github.com/pingdotgg/t3code/tree/3e9ce2748b9bccd10cd839a2ccbf1d28728054cd) into JavaScript-accessible syntax trees. The corpus includes tests, declarations and generated code. The vendored projects under `.repos/` are excluded.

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

Acorn uses the Svelte TypeScript plugin for TS/TSX and declaration syntax, with locations enabled as required by the plugin. Oxc default and eager raw transfer use identical options except for `experimentalRawTransfer`. The latter requires native support. Both modes must report the same successful files and top-level statement count. Declaration files use module grammar so ambient exports work in .d.cts. Other explicit CommonJS extensions use CommonJS mode. The remaining files use module mode. Decorators are enabled for the decorated Nitro declarations. Both the original yuku-parser package and its maintained successor, yuku, have separate entries.

The [Actions workflow](../../actions/workflows/bench.yml) publishes a job summary and a `parser-results` artifact. Its `summary.json` points to each median pass, `files.json` lists the paths in processing order, and each pass includes cumulative milliseconds after every file, plus the indices, paths and messages for failures. An unsuccessful attempt advances the attempted-file count only. Only parsers that succeed on every file qualify for the full-corpus ranking.
