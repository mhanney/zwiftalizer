import { buildPrompt } from "./buildPrompt";
import { parseLog } from "../main/parseLog";
import { DiagnosticsSection } from "../../types/diagnostics";

const URL: string = "https://example.com/diagnostics/";

function section(id: string, title: string): DiagnosticsSection {
  return {
    id,
    title,
    rules: { name: `${id}.txt`, content: `RULES OF ${title}\n` },
    fixes: [{ name: `${id}-fixes.txt`, content: `FIXES OF ${title}\n` }],
  };
}

const SECTIONS: DiagnosticsSection[] = [
  section("graphics-and-cpu-gpu-performance", "Graphics"),
  section("ant-sensors", "ANT+ sensors"),
  section("bluetooth-sensors", "Bluetooth sensors"),
  section("network", "Network"),
];

const HEAD: string =
  "[10:00:00] Log Time: 10:00:00 2024-01-15\n[10:00:01] Game Version: 1.60.0\n";
const ANT_DEVICE: string =
  "[10:00:02] [ANT] Pairing deviceID 12345 to channel 1\n[10:00:04] GAME_LoadLevel()  worldID = 1\n[10:00:05] [ANT] Rx Fail on channel 1\n[10:10:00] x\n";
const BLE_DEVICE: string =
  '[10:00:02] [BLE] Connecting to "Wahoo KICKR 1234"\n[10:00:02] (Power Source) Input: Wahoo KICKR 1234 (0x1A75D9C4) [BLE]\n';

function prompt(log: string): string {
  return buildPrompt(parseLog(log, "x"), SECTIONS, URL);
}

describe("buildPrompt", () => {
  it("has the instructions, the summary, the rules and the links, in that order", () => {
    const text: string = prompt(HEAD);
    const order: number[] = [
      "Please diagnose my Zwift setup",
      "# Part 1: Summary of my Zwift log",
      "- game version: 1.60.0",
      "# Part 2: Diagnostic rules that apply",
      "RULES OF Graphics",
      "# Part 3: Files with more detail",
    ].map((part) => text.indexOf(part));
    expect(
      order.every((at, i) => at >= 0 && (i === 0 || at > order[i - 1])),
    ).toBe(true);
  });

  it("always includes rules that do not depend on a kind of device", () => {
    const text: string = prompt(HEAD);
    expect(text).toContain("RULES OF Graphics");
    expect(text).toContain("RULES OF Network");
  });

  it("leaves out ANT+ and Bluetooth rules when the log has no such devices, and links to them", () => {
    const text: string = prompt(HEAD);
    expect(text).not.toContain("RULES OF ANT+ sensors");
    expect(text).not.toContain("RULES OF Bluetooth sensors");
    expect(text).toContain(
      "The rules for ANT+ sensors and Bluetooth sensors are not included, because my log shows no such devices.",
    );
    expect(text).toContain(`- ${URL}ant-sensors.txt (rules: ANT+ sensors)`);
    expect(text).toContain(`- ${URL}ant-sensors-fixes.txt`);
    expect(text).toContain(
      `- ${URL}bluetooth-sensors.txt (rules: Bluetooth sensors)`,
    );
  });

  it("includes Bluetooth rules when a Bluetooth device was paired", () => {
    const text: string = prompt(HEAD + BLE_DEVICE);
    expect(text).toContain("RULES OF Bluetooth sensors");
    expect(text).not.toContain("RULES OF ANT+ sensors");
    expect(text).toContain(
      "The rules for ANT+ sensors are not included, because my log shows no such devices.",
    );
    expect(text).not.toContain("(rules: Bluetooth sensors)");
  });

  it("includes ANT+ rules when the log has ANT+ activity", () => {
    const text: string = prompt(HEAD + ANT_DEVICE);
    expect(text).toContain("RULES OF ANT+ sensors");
    expect(text).not.toContain("(rules: ANT+ sensors)");
  });

  it("says nothing about left-out rules when every section applies", () => {
    const text: string = prompt(HEAD + BLE_DEVICE + ANT_DEVICE);
    expect(text).not.toContain("are not included");
    expect(text).not.toContain("Rules not included in this message");
  });

  it("links the fix files of the included rules, and never embeds the fix steps", () => {
    const text: string = prompt(HEAD);
    expect(text).toContain(
      `- ${URL}graphics-and-cpu-gpu-performance-fixes.txt`,
    );
    expect(text).toContain(`- ${URL}network-fixes.txt`);
    expect(text).not.toContain("FIXES OF");
  });

  it("tells the chatbot not to make things up", () => {
    const text: string = prompt(HEAD);
    expect(text).toContain(
      "Report a problem only when a rule's trigger is met",
    );
    expect(text).toContain(
      "Do not add problems, thresholds or causes from your own knowledge",
    );
    expect(text).toContain('ends with a line that starts "END OF FILE"');
    expect(text).toContain("do not fill the gap from memory");
    expect(text).toContain("say the rule could not be checked");
    // repeated after the rules, which are long
    expect(
      text.trimEnd().endsWith("any file you could not read to the end."),
    ).toBe(true);
  });
});
