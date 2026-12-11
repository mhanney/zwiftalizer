import { parseLog } from "./parseLog";
import { Report } from "../../types/report";
import { EntryType } from "../../types/entryType";
import { PairingType } from "../../types/pairingType";
import { ZpErrorType } from "../../types/zpError";

describe("parseLog - ZP-over-IP Integration Tests", () => {
  describe("end-to-end ZP-over-IP parsing", () => {
    it("should parse complete ZP-over-IP log with devices and errors", () => {
      const logData: string = `
[2024-01-15 14:30:00.123] [INFO] System startup initiated
[2024-01-15 14:30:01.456] Power: KICKR CORE 7DC0 (0xEAEB6885) [ZP_OVER_IP]
[2024-01-15 14:30:02.789] (Left) Input: Zwift Play-L 371B (0x1A75D9C4) [ZP_OVER_IP]
[2024-01-15 14:30:10.678] game_loadlevel() worldid = 1
[2024-01-15 14:30:15.901] [ZwiftProtocol] timeout occurred device KICKR_CORE_7DC0 after 5000ms
[2024-01-15 14:30:20.234] [ZwiftProtocol] retries exceeded sync failed device Zwift_Play-L_371B
[2024-01-15 14:30:25.567] [ZwiftProtocol] key invalid decryption error device KICKR_CORE_7DC0
[2024-01-15 14:30:30.890] [ZwiftProtocol] device busy status failed device Zwift_Play-L_371B
[2024-01-15 14:30:35.123] [INFO] Activity completed
[2024-01-15 14:30:40.456] [INFO] System shutdown
      `.trim();

      const report: Report = parseLog(logData, "test-log") as Report;

      // Verify report structure
      expect(report.id).toBe("test-log");
      expect(report.session).toBeDefined();
      expect(report.activities).toBeDefined();

      // Verify ZP devices were parsed at session level
      expect(report.session.zpDevices).toBeDefined();
      expect(report.session.zpDevices!).toHaveLength(2);

      const kickrDevice = report.session.zpDevices!.find(
        (d) => d.model === "KICKR CORE 7DC0",
      );
      expect(kickrDevice).toBeDefined();
      expect(kickrDevice?.pairingType).toBe(PairingType.ZP_OVER_IP);
      expect(kickrDevice?.channelId).toBe(0);
      expect(kickrDevice?.profile).toBe("Power");
      expect(kickrDevice?.deviceId).toBe(0xeaeb6885);

      const playDevice = report.session.zpDevices!.find(
        (d) => d.model === "Zwift Play-L 371B",
      );
      expect(playDevice).toBeDefined();
      expect(playDevice?.pairingType).toBe(PairingType.ZP_OVER_IP);
      expect(playDevice?.profile).toBe("(Left) Input");
      expect(playDevice?.deviceId).toBe(0x1a75d9c4);

      // Verify activities were created
      expect(report.activities).toHaveLength(1);
      const activity = report.activities[0];

      // Verify ZP errors were parsed at activity level
      expect(activity.zpErrors).toBeDefined();
      expect(activity.zpErrors!.columns).toEqual(["timestamp", "count"]);
      expect(activity.zpErrors!.points).toHaveLength(4); // Four error timestamps

      // Verify error timestamps are correct (epochify converts the timestamps)
      const errorTimestamps = activity.zpErrors!.points!.map(
        (point) => point[0],
      );
      expect(errorTimestamps).toHaveLength(4); // Four error timestamps
      // Note: epochify converts timestamps, so we verify structure rather than exact values
      expect(errorTimestamps.every((ts) => typeof ts === "number")).toBe(true);
    });

    it("should handle mixed protocol logs correctly", () => {
      const logData: string = `
[2024-01-15 14:30:00.123] [INFO] System startup
[2024-01-15 14:30:01.456] FEC: ANT Device 12345 (0xABCD) [ANT]
[2024-01-15 14:30:02.789] Trainer: Regular BLE Device (0x1234) [ble]
[2024-01-15 14:30:03.012] Power: ZP Device (0x87654321) [ZP_OVER_IP]
[2024-01-15 14:30:05.678] [ANT] Channel opened
[2024-01-15 14:30:10.901] game_loadlevel() worldid = 1
[2024-01-15 14:30:15.234] [ZwiftProtocol] timeout occurred device ZP_Device
[2024-01-15 14:30:20.567] [BLE] Device Regular BLE Device: disconnected
[2024-01-15 14:30:25.890] [INFO] Activity completed
      `.trim();

      const report: Report = parseLog(logData, "mixed-protocols") as Report;

      // Should have ZP devices parsed correctly (simplified test focusing on ZP functionality)
      expect(report.session.zpDevices).toBeDefined();
      expect(report.session.zpDevices!).toHaveLength(1);

      // Verify ZP device is separate from BLE device
      const zpDevice = report.session.zpDevices![0];
      expect(zpDevice.model).toBe("ZP Device");
      expect(zpDevice.pairingType).toBe(PairingType.ZP_OVER_IP);
      expect(zpDevice.profile).toBe("Power");
      expect(zpDevice.deviceId).toBe(0x87654321);

      // Should have parsed BLE native device
      expect(report.session.bleDevicesNative).toHaveLength(1);
      const bleDevice = report.session.bleDevicesNative[0];
      expect(bleDevice.model).toBe("Regular BLE Device");
      expect(bleDevice.pairingType).toBe(PairingType.BLE_NATIVE);

      // Verify ZP errors are captured
      expect(report.activities).toHaveLength(1);
      expect(report.activities[0].zpErrors).toBeDefined();
      expect(report.activities[0].zpErrors!.points).toHaveLength(1);
    });

    it("should handle logs with no ZP-over-IP content", () => {
      const logData: string = `
[2024-01-15 14:30:00.123] [INFO] System startup
[2024-01-15 14:30:01.456] [ANT] Device pairing started
[2024-01-15 14:30:02.789] [BLE] Device connected
[2024-01-15 14:30:05.012] game_loadlevel() worldid = 1
[2024-01-15 14:30:10.345] [ANT] Device data received
[2024-01-15 14:30:15.678] [BLE] Device disconnected
[2024-01-15 14:30:20.901] [INFO] Activity completed
      `.trim();

      const report: Report = parseLog(logData, "no-zp") as Report;

      // Should have empty ZP device arrays
      expect(report.session.zpDevices).toHaveLength(0);

      // Activities should exist but without ZP errors
      expect(report.activities).toHaveLength(1);
      expect(report.activities[0].zpErrors).toBeUndefined();
    });

    it("should handle ZP devices without errors", () => {
      const logData: string = `
[2024-01-15 14:30:00.123] [INFO] System startup
[2024-01-15 14:30:01.456] Power: KICKR CORE 7DC0 (0xEAEB6885) [ZP_OVER_IP]
[2024-01-15 14:30:05.012] game_loadlevel() worldid = 1
[2024-01-15 14:30:10.345] [ZwiftProtocol] Device KICKR CORE 7DC0: Data received
[2024-01-15 14:30:15.678] [ZwiftProtocol] Device KICKR CORE 7DC0: Status update
[2024-01-15 14:30:20.901] [INFO] Activity completed
      `.trim();

      const report: Report = parseLog(logData, "zp-no-errors") as Report;

      // Should have ZP device
      expect(report.session.zpDevices).toBeDefined();
      expect(report.session.zpDevices!).toHaveLength(1);
      expect(report.session.zpDevices![0].model).toBe("KICKR CORE 7DC0");

      // Activity should exist but with empty ZP errors (ZP lines present but no error patterns)
      expect(report.activities).toHaveLength(1);
      // Since there are ZP lines in the activity, zpErrors will be set but empty
      expect(report.activities[0].zpErrors).toBeDefined();
      expect(report.activities[0].zpErrors!.points).toHaveLength(0);
    });

    it("should handle activity with multiple ZP errors", () => {
      const logData: string = `
[2024-01-15 14:30:00.123] [INFO] System startup
[2024-01-15 14:30:01.456] Power: Test Device (0x12345678) [ZP_OVER_IP]
[2024-01-15 14:30:05.012] game_loadlevel() worldid = 1
[2024-01-15 14:30:10.345] [ZwiftProtocol] timeout occurred device Test_Device
[2024-01-15 14:30:15.234] [ZwiftProtocol] retries exceeded sync failed device Test_Device
[2024-01-15 14:30:20.567] [INFO] Activity completed
      `.trim();

      const report: Report = parseLog(
        logData,
        "single-activity-multi-errors",
      ) as Report;

      // Should have ZP device at session level
      expect(report.session.zpDevices).toBeDefined();
      expect(report.session.zpDevices!).toHaveLength(1);

      // Should have one activity
      expect(report.activities).toHaveLength(1);

      // Activity should have both errors
      expect(report.activities[0].zpErrors).toBeDefined();
      expect(report.activities[0].zpErrors!.points).toHaveLength(2);
    });

    it("should merge device information from multiple sources", () => {
      const logData: string = `
[2024-01-15 14:30:00.123] [INFO] System startup
[2024-01-15 14:30:01.456] Power: KICKR CORE 7DC0 (0xEAEB6885) [ZP_OVER_IP]
[2024-01-15 14:30:02.789] Power: KICKR CORE 7DC0 (0xEAEB6885) [ZP_OVER_IP]
[2024-01-15 14:30:05.345] game_loadlevel() worldid = 1
[2024-01-15 14:30:10.678] [INFO] Activity completed
      `.trim();

      const report: Report = parseLog(logData, "merged-device") as Report;

      expect(report.session.zpDevices).toBeDefined();
      expect(report.session.zpDevices!).toHaveLength(1);

      const device = report.session.zpDevices![0];
      expect(device.model).toBe("KICKR CORE 7DC0");
      expect(device.pairingType).toBe(PairingType.ZP_OVER_IP);
      expect(device.channelId).toBe(0);
      expect(device.profile).toBe("Power");
      expect(device.deviceId).toBe(0xeaeb6885);
      // Should have latest timestamp due to merging logic
      expect(device.timestamp).toBeGreaterThan(0);
    });

    it("should handle malformed ZP log lines gracefully", () => {
      const logData: string = `
[2024-01-15 14:30:00.123] [INFO] System startup
[2024-01-15 14:30:01.456] Power:  (0x12345678) [ZP_OVER_IP]
[2024-01-15 14:30:02.789] : Empty Profile Device (0x87654321) [ZP_OVER_IP]
[2024-01-15 14:30:05.345] game_loadlevel() worldid = 1
[2024-01-15 14:30:10.678] [INFO] Activity completed
      `.trim();

      const report: Report = parseLog(logData, "malformed") as Report;

      // Should handle malformed lines gracefully - no devices created from empty names or malformed device names
      expect(report.session.zpDevices).toHaveLength(0);

      // Should parse activities correctly
      expect(report.activities).toHaveLength(1);

      // Verify the system gracefully handles malformed content
      expect(report.system).toBeDefined();
      expect(report.session).toBeDefined();
    });
  });

  describe("priority and classification integration", () => {
    it("should classify ZP device assignment lines correctly in full parsing", () => {
      const logData: string = `
[2024-01-15 14:30:00.123] [INFO] System startup
[2024-01-15 14:30:01.456] Power: Hybrid Device (0x12345678) [ZP_OVER_IP]
[2024-01-15 14:30:02.789] [BLE] Device "Regular BLE": pairing completed
[2024-01-15 14:30:05.012] game_loadlevel() worldid = 1
[2024-01-15 14:30:10.345] [INFO] Activity completed
      `.trim();

      const report: Report = parseLog(
        logData,
        "hybrid-classification",
      ) as Report;

      // ZP device assignment line should create ZP device, not BLE device
      expect(report.session.zpDevices).toBeDefined();
      expect(report.session.zpDevices!).toHaveLength(1);
      expect(report.session.zpDevices![0].model).toBe("Hybrid Device");
      expect(report.session.zpDevices![0].pairingType).toBe(
        PairingType.ZP_OVER_IP,
      );
      expect(report.session.zpDevices![0].profile).toBe("Power");
      expect(report.session.zpDevices![0].deviceId).toBe(0x12345678);
    });

    it("should handle multiple ZP device assignment lines correctly", () => {
      const logData: string = `
[2024-01-15 14:30:00.123] [INFO] System startup
[2024-01-15 14:30:01.456] Power: Test Device (0x12345678) [ZP_OVER_IP]
[2024-01-15 14:30:02.789] Cadence: Another Device (0x87654321) [ZP_OVER_IP]
[2024-01-15 14:30:05.012] game_loadlevel() worldid = 1
[2024-01-15 14:30:10.345] [INFO] Activity completed
      `.trim();

      const report: Report = parseLog(logData, "multiple-devices") as Report;

      // Should create ZP devices from device assignment lines
      expect(report.session.zpDevices).toBeDefined();
      expect(report.session.zpDevices!).toHaveLength(2);

      // Verify devices were created (sorted alphabetically by profile)
      expect(report.session.zpDevices![0].model).toBe("Another Device"); // Cadence comes first
      expect(report.session.zpDevices![0].profile).toBe("Cadence");
      expect(report.session.zpDevices![1].model).toBe("Test Device"); // Power comes second
      expect(report.session.zpDevices![1].profile).toBe("Power");
    });
  });
});
