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

/** The part of the text before the left-out files, if any, and the summary. */
function mainPart(text: string): string {
  const leftOut: number = text.indexOf("so you do not need these files now");
  return text.slice(0, leftOut === -1 ? text.indexOf("## System") : leftOut);
}

describe("buildPrompt", () => {
  it("has the request and the links before the summary", () => {
    const text: string = prompt(HEAD);
    const order: number[] = [
      "Please diagnose my Zwift setup",
      `- ${URL}graphics-and-cpu-gpu-performance.txt`,
      "which problems apply to my setup and what to fix first",
      `- ${URL}graphics-and-cpu-gpu-performance-fixes.txt`,
      "## System",
      "- game version: 1.60.0",
    ].map((part) => text.indexOf(part));
    expect(
      order.every((at, i) => at >= 0 && (i === 0 || at > order[i - 1])),
    ).toBe(true);
  });

  it("is short: links, never the rules or fixes themselves", () => {
    const text: string = prompt(HEAD + BLE_DEVICE + ANT_DEVICE);
    expect(text).not.toContain("RULES OF");
    expect(text).not.toContain("FIXES OF");
    expect(text.length).toBeLessThan(5000);
  });

  it("always links rules that do not depend on a kind of device", () => {
    const main: string = mainPart(prompt(HEAD));
    expect(main).toContain(`- ${URL}graphics-and-cpu-gpu-performance.txt`);
    expect(main).toContain(`- ${URL}network.txt`);
    expect(main).toContain(`- ${URL}network-fixes.txt`);
  });

  it("sets aside ANT+ and Bluetooth files when the log has no such devices", () => {
    const text: string = prompt(HEAD);
    const main: string = mainPart(text);
    expect(main).not.toContain("ant-sensors");
    expect(main).not.toContain("bluetooth-sensors");
    expect(text).toContain(
      "My log shows no ANT+ sensors or Bluetooth sensors, so you do not need these files now. They are here in case I ask about them later:",
    );
    const later: string = text.slice(main.length, text.indexOf("## System"));
    for (const name of [
      "ant-sensors.txt",
      "ant-sensors-fixes.txt",
      "bluetooth-sensors.txt",
      "bluetooth-sensors-fixes.txt",
    ]) {
      expect(later).toContain(`- ${URL}${name}`);
    }
  });

  it("links Bluetooth rules when a Bluetooth device was paired", () => {
    const text: string = prompt(HEAD + BLE_DEVICE);
    expect(mainPart(text)).toContain(`- ${URL}bluetooth-sensors.txt`);
    expect(mainPart(text)).not.toContain("ant-sensors");
    expect(text).toContain("My log shows no ANT+ sensors, so");
  });

  it("links ANT+ rules when the log has ANT+ activity", () => {
    const text: string = prompt(HEAD + ANT_DEVICE);
    expect(mainPart(text)).toContain(`- ${URL}ant-sensors.txt`);
    expect(mainPart(text)).toContain(`- ${URL}ant-sensors-fixes.txt`);
  });

  it("sets nothing aside when every section applies", () => {
    expect(prompt(HEAD + BLE_DEVICE + ANT_DEVICE)).not.toContain(
      "so you do not need these files now",
    );
  });

  it("asks for problems only, by rule title, and no guessing", () => {
    const text: string = prompt(HEAD);
    expect(text).toContain("there is no need to list the rules that pass");
    expect(text).toContain("Refer to a rule by its title.");
    expect(text).toContain(
      "If you could not open one of these links, tell me which one rather than guessing what it says.",
    );
  });
});
