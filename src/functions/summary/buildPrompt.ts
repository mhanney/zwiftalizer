import { Activity } from "../../types/activity";
import { DiagnosticsFile, DiagnosticsSection } from "../../types/diagnostics";
import { Report } from "../../types/report";
import { END_OF_FILE } from "../diagnostics/splitDiagnostics";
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
 * The text a rider pastes into a chatbot: instructions, the log summary, the
 * diagnostic rules that apply to this log, and links to everything else.
 *
 * The rules are in the message itself because chatbots fetch only the start
 * of a long page, then guess at the rest. The steps for each fix, and the
 * rules for devices this rider does not have, stay behind links to small
 * files, and the instructions say what to do when a file cannot be read whole.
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

  const instructions: string[] = [
    "Please diagnose my Zwift setup, using only what is in this message and the files it links to. Part 1 is a summary of my Zwift log, made by the Zwiftalizer parser. Part 2 is the Zwiftalizer diagnostic rules that apply to it. Part 3 lists files with more detail.",
    "",
    "How to answer:",
    "1. Check the trigger of every rule in Part 2 against the numbers in Part 1. If a trigger needs a value Part 1 does not state (for example the CPU generation), work it out from what Part 1 does state and say that you did. If you cannot, say the rule could not be checked.",
    "2. Report a problem only when a rule's trigger is met. Name the rule and quote the numbers from Part 1 that meet it. Do not add problems, thresholds or causes from your own knowledge. If no rule is triggered, say that the log shows no problem these rules detect.",
    "3. Tell me, in plain language for a non-technical person, which problems apply and what to fix first. Name the fixes each triggered rule lists, in the order it lists them.",
    "4. The steps for carrying out the fixes are not in this message. They are in the files in Part 3. Before you describe how to do a fix, open the file named beside it and read it to the end.",
    `5. Every file in Part 3 ends with a line that starts "${END_OF_FILE}". If you cannot open a file, or what you got back does not contain that line, you have not read all of it. Tell me which file that was and give me its link. Do not describe what it says, and do not fill the gap from memory.`,
  ];
  if (leftOut.length > 0) {
    instructions.push(
      `6. The rules for ${leftOut.map((s: DiagnosticsSection) => s.title).join(" and ")} are not included, because my log shows no such devices. Do not assess those areas unless I ask and you have read their rules file in Part 3 to the end.`,
    );
  }

  const links: string[] = [
    "The steps for the fixes named in Part 2:",
    ...included.flatMap((s: DiagnosticsSection) => s.fixes.map(link)),
  ];
  if (leftOut.length > 0) {
    links.push(
      "",
      "Rules not included in this message, and their fixes:",
      ...leftOut.flatMap((s: DiagnosticsSection) => [
        `${link(s.rules)} (rules: ${s.title})`,
        ...s.fixes.map(link),
      ]),
    );
  }

  return `${[
    ...instructions,
    "",
    "# Part 1: Summary of my Zwift log",
    "",
    summarizeReport(report).trim(),
    "",
    "# Part 2: Diagnostic rules that apply",
    "",
    ...included.map((s: DiagnosticsSection) => s.rules.content),
    "# Part 3: Files with more detail",
    "",
    ...links,
    "",
    "Now answer by following the numbered steps at the top of this message. Report only what the rules and my log support, and tell me about any file you could not read to the end.",
  ].join("\n")}\n`;
}

export { buildPrompt };
