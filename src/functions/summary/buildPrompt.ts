import { Activity } from "../../types/activity";
import { DiagnosticsFile, DiagnosticsSection } from "../../types/diagnostics";
import { Report } from "../../types/report";
import { summarizeReport } from "./summarizeReport";

function hasAntPlus(report: Report): boolean {
  return (
    report.session.antDevices.length > 0 ||
    report.activities.some(
      (a: Activity) =>
        (a.antDisconnects?.points?.length ?? 0) > 0 ||
        (a.antRxFailures?.length ?? 0) > 0,
    )
  );
}

function hasBluetooth(report: Report): boolean {
  return (
    report.session.bleDevicesNative.length > 0 ||
    report.session.bleDevicesCompanion.length > 0 ||
    report.session.bleDevicesLan.length > 0 ||
    report.activities.some(
      (a: Activity) => (a.bleDisconnects?.points?.length ?? 0) > 0,
    )
  );
}

/**
 * Sections whose rules cannot apply to a log with no such devices. Every
 * other section always applies.
 */
const NEEDS_DEVICES: Record<string, (report: Report) => boolean> = {
  "ant-sensors": hasAntPlus,
  "bluetooth-sensors": hasBluetooth,
};

function applies(section: DiagnosticsSection, report: Report): boolean {
  return NEEDS_DEVICES[section.id]?.(report) ?? true;
}

/**
 * The text a rider pastes into a chatbot: a short request, links to the
 * diagnostic rules that apply to this log and to their fixes, and the log
 * summary.
 *
 * It is kept short and links small files on purpose. Chatbots fetch only the
 * start of a long page (so DIAGNOSTICS.txt is split by section), cut off a
 * long paste, and would not open links that came at the end of one.
 *
 * @param sections DIAGNOSTICS.txt, split by splitDiagnostics
 * @param filesUrl where the split files are served from, ending in "/"
 */
function buildPrompt(
  report: Report,
  sections: DiagnosticsSection[],
  filesUrl: string,
): string {
  const included: DiagnosticsSection[] = sections.filter(
    (s: DiagnosticsSection) => applies(s, report),
  );
  const leftOut: DiagnosticsSection[] = sections.filter(
    (s: DiagnosticsSection) => !applies(s, report),
  );
  function link(f: DiagnosticsFile): string {
    return `- ${filesUrl}${f.name}`;
  }

  const lines: string[] = [
    "Please diagnose my Zwift setup. Below is a summary of my Zwift log, produced by the Zwiftalizer parser.",
    "",
    "The Zwiftalizer diagnostic rules are in these files. Please read each one and check its rules against my summary:",
    ...included.map((s: DiagnosticsSection) => link(s.rules)),
    "",
    "Tell me, in plain language for a non-technical person, which problems apply to my setup and what to fix first. Only tell me about the problems you find; there is no need to list the rules that pass. Refer to a rule by its title.",
    "",
    "The steps for each fix are in these files. Open the ones for the problems you found:",
    ...included.flatMap((s: DiagnosticsSection) => s.fixes.map(link)),
    "",
    "If you could not open one of these links, tell me which one rather than guessing what it says.",
  ];
  if (leftOut.length > 0) {
    lines.push(
      "",
      `My log shows no ${leftOut.map((s: DiagnosticsSection) => s.title).join(" or ")}, so you do not need these files now. They are here in case I ask about them later:`,
      ...leftOut.flatMap((s: DiagnosticsSection) => [
        link(s.rules),
        ...s.fixes.map(link),
      ]),
    );
  }

  return `${[...lines, "", summarizeReport(report).trim()].join("\n")}\n`;
}

export { buildPrompt };
