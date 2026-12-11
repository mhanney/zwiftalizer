import { DiagnosticsFile, DiagnosticsSection } from "../../types/diagnostics";

/**
 * Fix files are kept under this many characters. Chatbots fetch only the
 * start of a long page (Gemini returned about 30,000 characters).
 */
const MAX_FIX_FILE_CHARS: number = 20_000;

/** The last line of every file, so a reader can tell it got the whole file. */
const END_OF_FILE: string = "END OF FILE";

const FIXES_TITLE: string = "Fixes";
const NOT_RULES: string[] = ["Contents", FIXES_TITLE];

// - [Check CPU Cooler Seating](#fix-checkcpucoolerseating)
const FIX_LINK: RegExp = /^- \[(.+)\]\(#(fix-[^)]+)\)$/gm;

function slug(title: string): string {
  return title
    .toLowerCase()
    .replace(/\+/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

/** Splits markdown at each heading of the given level; [title, body] pairs. */
function splitAtHeadings(markdown: string, level: string): [string, string][] {
  return markdown
    .split(new RegExp(`^(?=${level} )`, "m"))
    .filter((part: string) => part.startsWith(`${level} `))
    .map((part: string): [string, string] => {
      const newline: number = part.indexOf("\n");
      return [
        part.slice(level.length + 1, newline).trim(),
        part.slice(newline + 1).trim(),
      ];
    });
}

function file(name: string, heading: string, lines: string[]): DiagnosticsFile {
  return {
    name,
    content: `${[`# ${heading}`, ...lines, `${END_OF_FILE} ${name}`].join("\n\n")}\n`,
  };
}

/** The heading of a "### Title\n\n..." fix. */
function fixTitle(fix: string): string {
  return fix.slice(4, fix.indexOf("\n")).trim();
}

/** Packs fixes, in order, into as few files as stay under the size limit. */
function packFixes(fixes: string[]): string[][] {
  const groups: string[][] = [];
  let size: number = 0;
  for (const fix of fixes) {
    if (groups.length === 0 || size + fix.length > MAX_FIX_FILE_CHARS) {
      groups.push([]);
      size = 0;
    }
    groups[groups.length - 1].push(fix);
    size += fix.length;
  }
  return groups;
}

/**
 * Splits DIAGNOSTICS.txt into small files a chatbot can read whole: for each
 * section, one file of rules and one or more files with the steps for the
 * fixes those rules name. In the rules, the research notes and the rule ids
 * are left out and each fix names the file its steps are in.
 */
function splitDiagnostics(markdown: string): DiagnosticsSection[] {
  const credit: string =
    /^Copyright ©.*$/m.exec(markdown)?.[0].replace(/\[(.+?)\]\(.+?\)/g, "$1") ??
    "";
  const sections: [string, string][] = splitAtHeadings(markdown, "##");

  // anchor id -> "### Title\n\n..." for every fix
  const fixesById: Map<string, string> = new Map();
  const fixesBody: string =
    sections.find(([title]: [string, string]) => title === FIXES_TITLE)?.[1] ??
    "";
  for (const part of fixesBody.split(/^(?=<a id="fix-)/m)) {
    const match: RegExpExecArray | null = /^<a id="(fix-[^"]+)"><\/a>\s*/.exec(
      part,
    );
    if (match !== null) {
      fixesById.set(match[1], part.slice(match[0].length).trim());
    }
  }

  return sections
    .filter(([title]: [string, string]) => !NOT_RULES.includes(title))
    .map(([title, body]: [string, string]): DiagnosticsSection => {
      const id: string = slug(title);

      const fixIds: string[] = [
        ...new Set(
          [...body.matchAll(FIX_LINK)].map((m: RegExpMatchArray) => m[2]),
        ),
      ].filter((fixId: string) => fixesById.has(fixId));

      const groups: string[][] = packFixes(
        fixIds.map((fixId: string) => fixesById.get(fixId) as string),
      );
      const fileOfFix: Map<string, string> = new Map();
      let next: number = 0;
      const fixes: DiagnosticsFile[] = groups.map(
        (group: string[], i: number) => {
          const name: string =
            groups.length === 1
              ? `${id}-fixes.txt`
              : `${id}-fixes-${i + 1}.txt`;
          group.forEach(() => fileOfFix.set(fixIds[next++], name));
          return file(
            name,
            `Zwiftalizer fixes: ${title} (file ${i + 1} of ${groups.length})`,
            [
              `${credit} This file has the steps for ${group.length} fixes.`,
              ...group,
            ],
          );
        },
      );

      const rules: string = body
        // `graphics-low-fps-critical` · priority **critical** · ...
        // the id means nothing to a rider, and chatbots repeat it
        .replace(/^`[a-z0-9-]+` · (?=priority )/gm, "")
        .replace(/^\*\*Research notes[^\n]*\n(?:\s*\n|>[^\n]*\n)*/gm, "")
        .replace(FIX_LINK, (_: string, name: string, fixId: string) => {
          const inFile: string | undefined = fileOfFix.get(fixId);
          if (inFile === undefined) {
            return `- ${name}`;
          }
          // a rule can call a fix by another name than the fix's own heading
          const heading: string = fixTitle(fixesById.get(fixId) as string);
          return heading === name
            ? `- ${name} (steps in ${inFile})`
            : `- ${name} (steps in ${inFile}, under "${heading}")`;
        });

      return {
        id,
        title,
        rules: file(`${id}.txt`, `Zwiftalizer diagnostic rules: ${title}`, [
          `${credit} This file has ${splitAtHeadings(body, "###").length} rules.`,
          rules,
        ]),
        fixes,
      };
    });
}

export { splitDiagnostics };
