/**
 * Command line entry point: parses a Zwift log and prints the report as JSON.
 *
 *   node zwiftalizer-cli.mjs Log.txt > report.json
 *
 * The only Node-specific file; the parser itself (src/index.ts) has no Node code.
 */
import { readFileSync } from "fs";
import { basename } from "path";
import { parseLog } from "./functions/main/parseLog";
import { Report } from "./types/report";

const file: string | undefined = process.argv[2];

if (!file) {
  process.stderr.write("usage: node zwiftalizer-cli.mjs <path to Log.txt>\n");
  process.exit(1);
}

const report: Report = parseLog(readFileSync(file, "utf8"), basename(file));
process.stdout.write(`${JSON.stringify(report, null, 2)}\n`);
