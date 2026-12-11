import { parseLog } from "./parseLog";
import { summarizeReport } from "../summary/summarizeReport";
import { Report } from "../../types/report";
import { PairingType } from "../../types/pairingType";

// A small log in the format Zwift writes, with invented names and IDs:
// a trainer paired using Zwift Protocol over the network, and Zwift
// controllers and a heart rate monitor paired over Bluetooth.
const LOG: string = [
  "[10:00:00] Log Time: 10:00:00 2024-01-15",
  "[10:00:01] Game Version: 1.97.2",
  "[10:00:02] Power: KICKR CORE 1A2B (0x1A2B3C4D) [ZP_OVER_IP]",
  "[10:00:02] Cadence: KICKR CORE 1A2B (0x1A2B3C4D) [ZP_OVER_IP]",
  "[10:00:02] Controllable Trainer: KICKR CORE 1A2B (0x1A2B3C4D) [ZP_OVER_IP]",
  "[10:00:02] Non-Selected: KICKR CORE 9F8E (0x9F8E7D6C) [ZP_OVER_IP]",
  "[10:00:02] Heart Rate: HRM-Dual:012345 (0x5E6F7A8B) [BLE]",
  "[10:00:02] Shifter Input: Zwift Click 3C4D (0x3C4D5E6F) [BLE]",
  "[10:00:02] ZP Input: Zwift Ride 5E6F (0x5E6F7A8B) [BLE]",
  '[10:00:03] [BLE] Device use 2 for "Zwift Click 3C4D" configured for Zwift Protocol.',
  "[10:00:03] [ZwiftProtocol] Device name: Zwift Click",
  "[10:00:03] [ZwiftProtocol] Version: 1.0",
  "[10:00:05] GAME_LoadLevel() worldID = 1",
  "[10:00:10] ERROR LEVEL: [ZwiftProtocol] Zwift Click 3C4D Timeout for GET [object ID: 1] after 3 attempts",
  "[10:30:00] FPS 60.1, 1, 2, 3",
].join("\n");

describe("parseLog with Zwift Protocol devices", () => {
  const report: Report = parseLog(LOG, "test-log");

  it("lists the trainer paired over the network under zpDevices", () => {
    expect(
      report.session.zpDevices?.map((d) => [
        d.profile,
        d.model,
        d.pairingType,
      ]),
    ).toEqual([
      ["Cadence", "KICKR CORE 1A2B", PairingType.ZP_OVER_IP],
      ["Controllable Trainer", "KICKR CORE 1A2B", PairingType.ZP_OVER_IP],
      ["Power", "KICKR CORE 1A2B", PairingType.ZP_OVER_IP],
    ]);
  });

  it("lists Zwift controllers under Bluetooth, where the log puts them", () => {
    expect(report.session.bleDevicesNative.map((d) => d.model).sort()).toEqual([
      "HRM-Dual:012345",
      "Zwift Click 3C4D",
      "Zwift Ride 5E6F",
    ]);
  });

  it("returns an empty list when nothing is paired over the network", () => {
    const other: Report = parseLog(
      "[10:00:00] Log Time: 10:00:00 2024-01-15\n[10:00:02] Heart Rate: HRM (0x5E6F7A8B) [BLE]",
      "x",
    );
    expect(other.session.zpDevices).toEqual([]);
  });

  it("still finds the activity around Zwift Protocol lines", () => {
    expect(report.activities).toHaveLength(1);
    expect(report.activities[0].worldId).toBe(1);
  });

  it("labels the devices as Zwift Protocol, not Zwift Play, in the summary", () => {
    const summary: string = summarizeReport(report, "https://example.com/d");
    expect(summary).toContain(
      "- Zwift Protocol over network (Wi-Fi or ethernet) devices: Cadence: KICKR CORE 1A2B; Controllable Trainer: KICKR CORE 1A2B; Power: KICKR CORE 1A2B",
    );
    expect(summary).toContain("Shifter Input: Zwift Click 3C4D");
    expect(summary).not.toContain("Zwift Play");
    expect(summary).not.toContain("zpErrors");
  });
});
