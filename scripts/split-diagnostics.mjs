// Splits docs/DIAGNOSTICS.txt into the small files in docs/diagnostics/ that
// chatbots can read whole. Run by `npm run build`, after the bundle is built.
// The output is generated: edit docs/DIAGNOSTICS.txt, never these files.
import { mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { splitDiagnostics } from "../dist/zwiftalizer.mjs";

const out = new URL("../docs/diagnostics/", import.meta.url);
rmSync(out, { recursive: true, force: true });
mkdirSync(out);

const markdown = readFileSync(new URL("../docs/DIAGNOSTICS.txt", import.meta.url), "utf8");
const files = splitDiagnostics(markdown).flatMap((s) => [s.rules, ...s.fixes]);
for (const { name, content } of files) {
  writeFileSync(new URL(name, out), content);
}
console.log(`docs/diagnostics/: ${files.length} files`);
