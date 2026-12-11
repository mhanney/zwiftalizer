import { readFileSync } from "fs";
import { join } from "path";
import { splitDiagnostics } from "./splitDiagnostics";
import { DiagnosticsFile, DiagnosticsSection } from "../../types/diagnostics";

function fix(id: string, title: string, steps: string): string {
  return `<a id="fix-${id}"></a>\n\n### ${title}\n\n${steps}\n`;
}

const SMALL: string = [
  "# Zwiftalizer diagnostics",
  "",
  "Intro text.",
  "",
  "Copyright © 2015–2026 Mike Hanney. Licensed under [CC BY-SA 4.0](https://example.com/cc): share.",
  "",
  "## Contents",
  "",
  "- [ANT+ sensors](#ant-sensors) (2)",
  "",
  "## ANT+ sensors",
  "",
  "### Rule One",
  "",
  "`sensors-ant-rule-one` · priority **high** · severity **error** · score penalty 30",
  "",
  "**Trigger**",
  "",
  "- `antDisconnects` ≥ 5",
  "",
  "**Research notes (from the source)**",
  "",
  "> Secret sauce line one",
  ">",
  "> Secret sauce line two",
  "",
  "**Fixes, in order**",
  "",
  "- [Move The Dongle](#fix-movedongle)",
  "- [Use A Cable](#fix-usecable)",
  "",
  "### Rule Two",
  "",
  "**Fixes, in order**",
  "",
  "- [Use A Cable](#fix-usecable)",
  "- [Not Written Yet](#fix-missing)",
  "",
  "## Network",
  "",
  "### Rule Three",
  "",
  "**Fixes, in order**",
  "",
  "- [Restart Router](#fix-restartrouter)",
  "",
  "## Fixes",
  "",
  fix("movedongle", "Move The Dongle", "Put it near the bike."),
  fix("usecable", "Use A Cable", "A USB extension cable."),
  fix("restartrouter", "Restart Router", "Turn it off and on."),
  fix("unused", "Nobody Uses This", "Nothing."),
].join("\n");

describe("splitDiagnostics", () => {
  const sections: DiagnosticsSection[] = splitDiagnostics(SMALL);
  const [ant, network] = sections;

  it("makes one section for each group of rules", () => {
    expect(sections.map((s) => [s.id, s.title])).toEqual([
      ["ant-sensors", "ANT+ sensors"],
      ["network", "Network"],
    ]);
  });

  it("names the files after the section", () => {
    expect(ant.rules.name).toBe("ant-sensors.txt");
    expect(ant.fixes.map((f) => f.name)).toEqual(["ant-sensors-fixes.txt"]);
  });

  it("keeps the rules and their triggers", () => {
    expect(ant.rules.content).toContain("### Rule One");
    expect(ant.rules.content).toContain("- `antDisconnects` ≥ 5");
    expect(ant.rules.content).toContain("This file has 2 rules.");
    expect(ant.rules.content).not.toContain("Rule Three");
  });

  it("leaves out the research notes but keeps what follows them", () => {
    expect(ant.rules.content).not.toContain("Research notes");
    expect(ant.rules.content).not.toContain("Secret sauce");
    expect(ant.rules.content).toContain("**Fixes, in order**");
  });

  it("leaves out the rule id but keeps the priority and severity", () => {
    expect(ant.rules.content).not.toContain("sensors-ant-rule-one");
    expect(ant.rules.content).toContain(
      "\npriority **high** · severity **error** · score penalty 30\n",
    );
  });

  it("says which file has the steps for each fix", () => {
    expect(ant.rules.content).toContain(
      "- Move The Dongle (steps in ant-sensors-fixes.txt)",
    );
    expect(ant.rules.content).not.toContain("#fix-");
  });

  it("gives the fix's own heading when a rule calls it something else", () => {
    const [renamed] = splitDiagnostics(
      [
        "## Network",
        "",
        "### Rule",
        "",
        "- [Close Heavy Apps](#fix-closeapps)",
        "",
        "## Fixes",
        "",
        fix("closeapps", "Close Background Applications", "Close them."),
      ].join("\n"),
    );
    expect(renamed.rules.content).toContain(
      '- Close Heavy Apps (steps in network-fixes.txt, under "Close Background Applications")',
    );
  });

  it("names a fix that has no steps without pointing at a file", () => {
    expect(ant.rules.content).toMatch(/^- Not Written Yet$/m);
  });

  it("puts each fix a section uses in its fix file, once", () => {
    const content: string = ant.fixes[0].content;
    expect(content.match(/^### /gm)).toHaveLength(2);
    expect(content).toContain("### Move The Dongle\n\nPut it near the bike.");
    expect(content).toContain("### Use A Cable");
    expect(content).toContain("the steps for 2 fixes");
    expect(content).not.toContain("Restart Router");
    expect(content).not.toContain("<a id=");
    expect(network.fixes[0].content).toContain("### Restart Router");
  });

  it("credits the author in every file, without markdown links", () => {
    for (const f of [ant.rules, ...ant.fixes]) {
      expect(f.content).toContain(
        "Copyright © 2015–2026 Mike Hanney. Licensed under CC BY-SA 4.0: share.",
      );
    }
  });

  it("ends every file with an end marker naming the file", () => {
    expect(ant.rules.content.endsWith("\nEND OF FILE ant-sensors.txt\n")).toBe(
      true,
    );
    expect(
      ant.fixes[0].content.endsWith("\nEND OF FILE ant-sensors-fixes.txt\n"),
    ).toBe(true);
  });

  it("splits a long list of fixes into numbered files under the size limit", () => {
    const long: string = [
      "## Network",
      "",
      "### Rule",
      "",
      "- [Fix A](#fix-a)",
      "- [Fix B](#fix-b)",
      "- [Fix C](#fix-c)",
      "",
      "## Fixes",
      "",
      fix("a", "Fix A", "a".repeat(9000)),
      fix("b", "Fix B", "b".repeat(9000)),
      fix("c", "Fix C", "c".repeat(9000)),
    ].join("\n");
    const [section] = splitDiagnostics(long);
    expect(section.fixes.map((f) => f.name)).toEqual([
      "network-fixes-1.txt",
      "network-fixes-2.txt",
    ]);
    expect(section.fixes[0].content).toContain("(file 1 of 2)");
    expect(section.rules.content).toContain(
      "- Fix B (steps in network-fixes-1.txt)",
    );
    expect(section.rules.content).toContain(
      "- Fix C (steps in network-fixes-2.txt)",
    );
    expect(section.fixes[1].content).toContain("### Fix C");
  });
});

describe("splitDiagnostics on docs/DIAGNOSTICS.txt", () => {
  const sections: DiagnosticsSection[] = splitDiagnostics(
    readFileSync(join(__dirname, "../../../docs/DIAGNOSTICS.txt"), "utf8"),
  );
  const files: DiagnosticsFile[] = sections.flatMap((s) => [
    s.rules,
    ...s.fixes,
  ]);

  it("finds the five sections the prompt builder knows by id", () => {
    expect(sections.map((s) => s.id)).toEqual([
      "graphics-and-cpu-gpu-performance",
      "system-hardware",
      "ant-sensors",
      "bluetooth-sensors",
      "network",
    ]);
  });

  it("keeps all 43 rules", () => {
    const rules: number = sections.reduce(
      (n, s) => n + (s.rules.content.match(/^### /gm) ?? []).length,
      0,
    );
    expect(rules).toBe(43);
  });

  it("keeps every file small enough for a chatbot to read whole", () => {
    for (const f of files) {
      expect([f.name, f.content.length < 25_000]).toEqual([f.name, true]);
    }
  });

  it("has the steps for every fix in the file the rule names", () => {
    let checked: number = 0;
    for (const section of sections) {
      for (const [, title, name, heading] of section.rules.content.matchAll(
        /^- (.+) \(steps in ([^,)]+)(?:, under "(.+)")?\)$/gm,
      )) {
        const fixFile: DiagnosticsFile | undefined = section.fixes.find(
          (f) => f.name === name,
        );
        expect([
          title,
          fixFile?.content.includes(`### ${heading ?? title}\n`),
        ]).toEqual([title, true]);
        checked++;
      }
      // no fix is named without a file
      expect(section.rules.content).not.toMatch(/\(#fix-/);
    }
    expect(checked).toBeGreaterThan(100);
  });

  it("has no research notes, rule ids or leftover anchors", () => {
    for (const f of files) {
      expect(f.content).not.toMatch(/^`[a-z0-9-]+` · /m);
      expect(f.content).not.toContain("Research notes");
      expect(f.content).not.toContain("<a id=");
      expect(f.content.trimEnd().endsWith(`END OF FILE ${f.name}`)).toBe(true);
    }
  });

  it("keeps the note on reading the fps vs udp_stc correlation with the graphics rules", () => {
    expect(sections[0].rules.content).toContain(
      "A correlation check written as `fps` vs `udp_stc`",
    );
  });
});
