# zwiftalizer-parser

The Zwift `Log.txt` parser that powered Zwiftalizer (2016–2026), written in TypeScript. Riders can use it at [zwiftalizer.com](https://zwiftalizer.com/).

## What it extracts

- Session: platform, start/end time, duration
- System: CPU, GPU, RAM, OpenGL/driver, graphics profile, resolution
- Graphics: FPS time series
- ANT+: paired devices, Rx Fail counts per channel, disconnects, FE-C transfer failures
- Bluetooth: devices (native, companion app, LAN/Direct Connect), disconnects, FTMS resends and trainer resets
- Zwift Protocol over network: devices paired with `[ZP_OVER_IP]`, such as a KICKR CORE on Wi-Fi
  or ethernet. (Zwift Play, Click and Ride controllers pair over Bluetooth and are listed there.)
- Network: UDP metrics, latency threshold tests, world clock offsets
- Activities: start/end times, worlds and the routes ridden

`src/functions/extractor/expressions.ts` is the most reusable part. It holds the regexes and
covers log format changes from 2016 to 2026, including the older `ANT  :` / `BLE  :` line
prefixes and the newer `[ANT]` / `[BLE]` ones.

## For riders

Open [zwiftalizer.com](https://zwiftalizer.com/), drag in your `Log.txt`, click **Copy prompt** and paste it into ChatGPT,
Claude or Gemini. The page explains where to find the log. Nothing is uploaded: the log is read in the
browser, and the summary leaves out your email address and player ID. Device names are included
as they appear in the log, so a device named after its owner (e.g. "Jane's Apple Watch") will
show that name; the summary can be edited on the page before copying.

The page is `docs/index.html`. On every push to `main`, GitHub Actions builds the parser from
`src/` and deploys `docs/` to GitHub Pages (Settings → Pages → Source: GitHub Actions). The built
bundle is never committed, so the code the page runs always matches the source in this repository.

## For developers

```sh
npm install
npm run build
```

| Output | What it is |
|---|---|
| `dist/zwiftalizer.mjs` | The whole parser as one JavaScript file with no dependencies. Works in browsers, Node, Deno, Bun. |
| `dist/zwiftalizer-cli.mjs` | Command line: `node dist/zwiftalizer-cli.mjs Log.txt > report.json` |
| `docs/` | The rider page and `DIAGNOSTICS.txt`, the diagnostic rules (markdown, saved as `.txt` because chatbots such as Gemini won't read `text/markdown` URLs). The build copies `zwiftalizer.mjs` here for the page to use, and splits `DIAGNOSTICS.txt` into the small files in `docs/diagnostics/` (one of rules and one of fixes per section) that chatbots can read whole; both are ignored by git. |

```js
import { buildPrompt, parseLog, splitDiagnostics, summarizeReport } from "./zwiftalizer.mjs";

const report = parseLog(logText, "some-id"); // full report (large)
const summary = summarizeReport(report);     // the figures the rules are checked against

// what the rider page copies: a short request, links to the rules that apply
// to this log and to their fix steps, and the summary
const sections = splitDiagnostics(diagnosticsText); // the text of docs/DIAGNOSTICS.txt
const prompt = buildPrompt(report, sections, "https://example.com/diagnostics/");
```

The pasted text is kept short and links the small files in `docs/diagnostics/`. Chatbots fetch
only the first part of a long page, cut off a long paste, and did not open links given at the
end of one.

The full report (and so the CLI's JSON output) includes `session.emailAddress` and
`session.playerId` from the log. Remove them before sharing a report. The summary omits both.

Times are the log's own local wall-clock times (Zwift writes no time zone). Numeric timestamps
encode that wall-clock time as if it were UTC, so format them with UTC methods
(`new Date(ms).toISOString()`, `getUTCHours()`) to show exactly what the log shows.
Date strings such as `session.startDateTime` have no zone suffix.

The parser is plain string processing with no Node-specific code. For large logs in a browser,
call `parseLog` from a Web Worker so the page stays responsive.

To try the page locally: `npm run build && python3 -m http.server -d docs`, then open
http://localhost:8000.

## Development

```sh
npm test
npm run typecheck
npm run lint
```

See [CONTRIBUTING.md](CONTRIBUTING.md) before opening an issue or pull request.

## Notes

- Tests that depended on real user logs were removed for privacy, so the remaining suite only
  covers the pure functions. Add your own logs locally to test against real data.
- Zwift is a trademark of Zwift, Inc. This project is not affiliated with Zwift.

## Support

Zwiftalizer is free. If it helped you, you can [buy me a coffee](https://buymeacoffee.com/mhanney).
Not required, but very much appreciated.

## License

- **Code** (everything except `docs/DIAGNOSTICS.txt`): [GNU AGPL-3.0](LICENSE). You can use, modify and
  redistribute it, including commercially, but if you distribute it or run a modified version as a
  network service, you must publish your full source under the same licence.
- **[`docs/DIAGNOSTICS.txt`](docs/DIAGNOSTICS.txt)**: [CC BY-SA 4.0](LICENSE-DOCS). Share and adapt with credit; adaptations must
  use the same licence.

Copyright © 2015–2026 Mike Hanney.
