import { parseLog } from "../main/parseLog";
import { Report } from "../../types/report";

const HEAD: string = "[10:00:00] Log Time: 10:00:00 2024-01-15";
const DISCONNECT: string =
  '[BLE] Device: "KICKR" has new connection status: disconnected';

function parse(lines: string[]): Report {
  return parseLog([HEAD, ...lines].join("\n"), "x");
}

describe("parseActivities", () => {
  it("attributes the line just before a world load to the earlier activity", () => {
    const report: Report = parse([
      "[10:00:03] GAME_LoadLevel() worldID = 1",
      `[10:00:04] ${DISCONNECT}`,
      "[10:00:05] GAME_LoadLevel() worldID = 2",
      "[10:00:09] x",
    ]);
    expect(report.activities[0].bleDisconnects.summary.totalDisconnects).toBe(
      1,
    );
    expect(report.activities[1].bleDisconnects.summary.totalDisconnects).toBe(
      0,
    );
  });

  it("gives every log line from the first world load onwards to exactly one activity", () => {
    const report: Report = parse([
      "[10:00:03] GAME_LoadLevel() worldID = 1",
      "[10:00:04] a",
      "[10:00:05] GAME_LoadLevel() worldID = 2",
      "[10:00:06] b",
      "[10:00:07] GAME_LoadLevel() worldID = 3",
      "[10:00:09] c",
    ]);
    // line 0 is the Log Time line
    expect(
      report.activities.map((a) => [a.logStartLineIndex, a.logEndLineIndex]),
    ).toEqual([
      [1, 3],
      [3, 5],
      [5, 7],
    ]);
  });

  it("sets durationFormatted", () => {
    const report: Report = parse([
      "[10:00:00] GAME_LoadLevel() worldID = 1",
      "[11:01:01] GAME_LoadLevel() worldID = 2",
      "[11:01:31] x",
    ]);
    expect(report.activities.map((a) => a.durationFormatted)).toEqual([
      "01:01:01",
      "00:00:30",
    ]);
  });

  it("leaves route undefined when no route was logged", () => {
    const report: Report = parse([
      "[10:00:03] GAME_LoadLevel() worldID = 1",
      "[10:00:05] GAME_LoadLevel() worldID = 2",
      "[10:00:09] x",
    ]);
    expect(report.activities.map((a) => a.route)).toEqual([
      undefined,
      undefined,
    ]);
  });

  it("reads the route set inside the activity", () => {
    const report: Report = parse([
      "[10:00:03] GAME_LoadLevel() worldID = 1",
      "[10:00:04] Select Route in DropIn Dialog Constructor",
      "[10:00:04] Setting Route:   Knickerbocker",
      "[10:00:09] x",
    ]);
    expect(report.activities[0].route).toBe("Knickerbocker");
  });

  it("falls back to the route chosen before the world loaded", () => {
    const report: Report = parse([
      "[10:00:03] GAME_LoadLevel() worldID = 0",
      "[10:00:04] Setting Route:   Greater London Flat",
      "[10:00:05] GAME_LoadLevel() worldID = 2",
      "[10:00:06] Trying to SetRoute() in an event",
      "[10:00:09] x",
    ]);
    expect(report.activities[1].route).toBe("Greater London Flat");
  });
});
