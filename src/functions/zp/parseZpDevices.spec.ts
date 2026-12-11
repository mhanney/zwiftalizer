import { ZpDeviceParser, ZpDeviceParsingResult } from "./parseZpDevices";
import { PairingType } from "../../types/pairingType";
import { DevicePairing } from "../../types/devicePairing";

describe("ZpDeviceParser", () => {
  describe("parseZpDevices", () => {
    it("should parse ZP device assignment lines correctly", () => {
      const logLines: string[] = [
        "[1234567890] Power: KICKR CORE 7DC0 (0xEAEB6885) [ZP_OVER_IP]",
        "[1234567891] (Left) Input: Zwift Play-L 371B (0x1A75D9C4) [ZP_OVER_IP]",
        "[1234567892] (Right) Input: Zwift Play-R FA27 (0x1319B91F) [ZP_OVER_IP]",
      ];

      const result: ZpDeviceParsingResult =
        ZpDeviceParser.parseZpDevices(logLines);

      expect(result.devices).toHaveLength(3);
      expect(result.errors).toHaveLength(0);

      // Check first device (sorted alphabetically by profile)
      expect(result.devices[0].pairingType).toBe(PairingType.ZP_OVER_IP);
      expect(result.devices[0].model).toBe("Zwift Play-L 371B");
      expect(result.devices[0].channelId).toBe(0);
      expect(result.devices[0].timestamp).toBe(1234567891);
      expect(result.devices[0].profile).toBe("(Left) Input");
      expect(result.devices[0].deviceId).toBe(0x1a75d9c4);

      // Check second device
      expect(result.devices[1].model).toBe("Zwift Play-R FA27");
      expect(result.devices[1].profile).toBe("(Right) Input");
      expect(result.devices[1].deviceId).toBe(0x1319b91f);

      // Check third device
      expect(result.devices[2].model).toBe("KICKR CORE 7DC0");
      expect(result.devices[2].profile).toBe("Power");
      expect(result.devices[2].deviceId).toBe(0xeaeb6885);
    });

    it("should parse Non-Selected devices and exclude them", () => {
      const logLines: string[] = [
        "[1234567890] Power: KICKR CORE 7DC0 (0xEAEB6885) [ZP_OVER_IP]",
        "[1234567891] Non-Selected: Zwift Play-L 371B (0x1A75D9C4) [ZP_OVER_IP]",
        "[1234567892] (Right) Input: Zwift Play-R FA27 (0x1319B91F) [ZP_OVER_IP]",
      ];

      const result: ZpDeviceParsingResult =
        ZpDeviceParser.parseZpDevices(logLines);

      expect(result.devices).toHaveLength(2);
      expect(result.errors).toHaveLength(0);

      // Check first device (sorted alphabetically by profile)
      expect(result.devices[0].model).toBe("Zwift Play-R FA27");
      expect(result.devices[0].profile).toBe("(Right) Input");
      expect(result.devices[0].deviceId).toBe(0x1319b91f);

      // Check second device (Non-Selected should be excluded)
      expect(result.devices[1].model).toBe("KICKR CORE 7DC0");
      expect(result.devices[1].profile).toBe("Power");
      expect(result.devices[1].deviceId).toBe(0xeaeb6885);

      // Verify Non-Selected device is not present
      const nonSelectedDevice: DevicePairing | undefined = result.devices.find(
        (d) => d.model === "Zwift Play-L 371B",
      );
      expect(nonSelectedDevice).toBeUndefined();
    });

    it("should handle duplicate device assignments with latest timestamp", () => {
      const logLines: string[] = [
        "[1234567890] Power: KICKR CORE 7DC0 (0xEAEB6885) [ZP_OVER_IP]",
        "[1234567895] Power: KICKR CORE 7DC0 (0xEAEB6885) [ZP_OVER_IP]",
      ];

      const result: ZpDeviceParsingResult =
        ZpDeviceParser.parseZpDevices(logLines);

      expect(result.devices).toHaveLength(1);
      expect(result.errors).toHaveLength(0);

      const device: DevicePairing = result.devices[0];
      expect(device.model).toBe("KICKR CORE 7DC0");
      expect(device.timestamp).toBe(1234567895); // Latest timestamp
      expect(device.profile).toBe("Power");
      expect(device.deviceId).toBe(0xeaeb6885);
      expect(device.channelId).toBe(0);
    });

    it("should handle empty input gracefully", () => {
      const result: ZpDeviceParsingResult = ZpDeviceParser.parseZpDevices([]);

      expect(result.devices).toHaveLength(0);
      expect(result.errors).toHaveLength(0);
    });

    it("should handle invalid log lines gracefully", () => {
      const logLines: string[] = [
        "invalid log line",
        "[1234567890] [BLE] Some other BLE line",
        "[1234567890] [ANT] ANT line",
        "[1234567891] Power: KICKR CORE 7DC0 (0xEAEB6885) [ZP_OVER_IP]",
      ];

      const result: ZpDeviceParsingResult =
        ZpDeviceParser.parseZpDevices(logLines);

      expect(result.devices).toHaveLength(1);
      expect(result.devices[0].model).toBe("KICKR CORE 7DC0");
      // Invalid lines are silently ignored, not considered errors
      expect(result.errors).toHaveLength(0);
    });

    it("should set channel ID to 0 for ZP devices", () => {
      const logLines: string[] = [
        "[1234567890] Power: Test Device A (0x12345678) [ZP_OVER_IP]",
        "[1234567891] Cadence: Test Device B (0x87654321) [ZP_OVER_IP]",
      ];

      const result: ZpDeviceParsingResult =
        ZpDeviceParser.parseZpDevices(logLines);

      expect(result.devices).toHaveLength(2);
      expect(result.devices[0].channelId).toBe(0);
      expect(result.devices[1].channelId).toBe(0);
    });

    it("should handle malformed device names gracefully", () => {
      const logLines: string[] = [
        "[1234567890] Power:  (0x12345678) [ZP_OVER_IP]",
        "[1234567891] : Empty Profile Device (0x87654321) [ZP_OVER_IP]",
      ];

      const result: ZpDeviceParsingResult =
        ZpDeviceParser.parseZpDevices(logLines);

      // Should not create devices with empty names - patterns should not match
      expect(result.devices).toHaveLength(0);
      // Malformed lines are silently ignored, not errors
      expect(result.errors).toHaveLength(0);
    });

    it("should parse device IDs from hex format correctly", () => {
      const logLines: string[] = [
        "[1234567890] Power: Test1 (0x12345678) [ZP_OVER_IP]",
        "[1234567891] Cadence: Test2 (0xABCDEF00) [ZP_OVER_IP]",
        "[1234567892] Heart Rate: Test3 (0xFFFFFFFF) [ZP_OVER_IP]",
      ];

      const result: ZpDeviceParsingResult =
        ZpDeviceParser.parseZpDevices(logLines);

      expect(result.devices).toHaveLength(3);

      expect(result.devices[0].deviceId).toBe(0xabcdef00); // Cadence comes first alphabetically
      expect(result.devices[1].deviceId).toBe(0xffffffff); // Heart Rate
      expect(result.devices[2].deviceId).toBe(0x12345678); // Power
    });
  });

  describe("updateDeviceMetadata", () => {
    it("should update device metadata correctly", () => {
      const device: DevicePairing = {
        pairingType: PairingType.ZP_OVER_IP,
        timestamp: 1234567890,
        channelId: 1,
        deviceId: 0,
        model: "Test Device",
        profile: "ZP_OVER_IP",
      };

      const stateChange: {
        timestamp: number;
        state: string;
        details?: string;
      } = {
        timestamp: 1234567891,
        state: "connected",
        details: "Device connected successfully",
      };

      const updatedDevice: DevicePairing = ZpDeviceParser.updateDeviceMetadata(
        device,
        "v2.1",
        "v1.0.5",
        "v3.2",
        stateChange,
      );

      expect(updatedDevice.zpMetadata?.protocolVersion).toBe("v2.1");
      expect(updatedDevice.zpMetadata?.systemVersion).toBe("v1.0.5");
      expect(updatedDevice.zpMetadata?.hardwareVersion).toBe("v3.2");
      expect(updatedDevice.zpMetadata?.stateChanges).toHaveLength(1);
      expect(updatedDevice.zpMetadata?.stateChanges?.[0]).toEqual(stateChange);
    });

    it("should preserve existing metadata when updating", () => {
      const device: DevicePairing = {
        pairingType: PairingType.ZP_OVER_IP,
        timestamp: 1234567890,
        channelId: 1,
        deviceId: 0,
        model: "Test Device",
        profile: "ZP_OVER_IP",
        zpMetadata: {
          protocolVersion: "v1.0",
          stateChanges: [{ timestamp: 1234567889, state: "connecting" }],
        },
      };

      const updatedDevice: DevicePairing = ZpDeviceParser.updateDeviceMetadata(
        device,
        undefined,
        "v2.0",
        undefined,
        { timestamp: 1234567891, state: "connected" },
      );

      expect(updatedDevice.zpMetadata?.protocolVersion).toBe("v1.0"); // Preserved
      expect(updatedDevice.zpMetadata?.systemVersion).toBe("v2.0"); // Updated
      expect(updatedDevice.zpMetadata?.stateChanges).toHaveLength(2); // Added to existing
    });
  });

  describe("mergeZpDevices", () => {
    it("should merge device arrays and remove duplicates", () => {
      const devices1: DevicePairing[] = [
        {
          pairingType: PairingType.ZP_OVER_IP,
          timestamp: 1234567890,
          channelId: 1,
          deviceId: 0,
          model: "Device A",
          profile: "ZP_OVER_IP",
          zpMetadata: { protocolVersion: "v1.0", stateChanges: [] },
        },
      ];

      const devices2: DevicePairing[] = [
        {
          pairingType: PairingType.ZP_OVER_IP,
          timestamp: 1234567895, // Later timestamp
          channelId: 1,
          deviceId: 0,
          model: "Device A", // Same device
          profile: "ZP_OVER_IP",
          zpMetadata: { systemVersion: "v2.0", stateChanges: [] },
        },
        {
          pairingType: PairingType.ZP_OVER_IP,
          timestamp: 1234567892,
          channelId: 2,
          deviceId: 0,
          model: "Device B",
          profile: "ZP_OVER_IP",
        },
      ];

      const merged: DevicePairing[] = ZpDeviceParser.mergeZpDevices([
        devices1,
        devices2,
      ]);

      expect(merged).toHaveLength(2);

      // Device A should be merged with later timestamp
      const deviceA: DevicePairing | undefined = merged.find(
        (d) => d.model === "Device A",
      );
      expect(deviceA?.timestamp).toBe(1234567895);
      expect(deviceA?.zpMetadata?.protocolVersion).toBe("v1.0");
      expect(deviceA?.zpMetadata?.systemVersion).toBe("v2.0");

      // Device B should be present
      const deviceB: DevicePairing | undefined = merged.find(
        (d) => d.model === "Device B",
      );
      expect(deviceB).toBeDefined();
    });

    it("should filter out non-ZP devices", () => {
      const devices: DevicePairing[] = [
        {
          pairingType: PairingType.ZP_OVER_IP,
          timestamp: 1234567890,
          channelId: 1,
          deviceId: 0,
          model: "ZP Device",
          profile: "ZP_OVER_IP",
        },
        {
          pairingType: PairingType.BLE_NATIVE,
          timestamp: 1234567890,
          channelId: 1,
          deviceId: 0,
          model: "BLE Device",
          profile: "BLE",
        },
      ];

      const merged: DevicePairing[] = ZpDeviceParser.mergeZpDevices([devices]);

      expect(merged).toHaveLength(1);
      expect(merged[0].model).toBe("ZP Device");
    });
  });
});
