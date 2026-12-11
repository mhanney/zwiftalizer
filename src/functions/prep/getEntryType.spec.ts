import getEntryType from "./getEntryType";
import { EntryType } from "../../types/entryType";

describe("getEntryType", () => {
  describe("Zwift Protocol lines", () => {
    it("classifies devices paired over the network as ZP_OVER_IP", () => {
      const logLines: string[] = [
        "[1234567890] Power: KICKR CORE 1A2B (0x1A2B3C4D) [ZP_OVER_IP]",
        "[1234567890] Controllable Trainer: KICKR CORE 1A2B (0x1A2B3C4D) [ZP_OVER_IP]",
        "[1234567890] Non-Selected: KICKR CORE 1A2B (0x1A2B3C4D) [ZP_OVER_IP]",
      ];

      logLines.forEach((line) => {
        expect(getEntryType(line)).toBe(EntryType.ZP_OVER_IP);
      });
    });

    it("does not treat other Zwift Protocol lines as network-paired devices", () => {
      expect(
        getEntryType("[1234567890] [ZwiftProtocol] Device name: Zwift Click"),
      ).not.toBe(EntryType.ZP_OVER_IP);
      expect(
        getEntryType(
          '[1234567890] [BLE] Device use 2 for "Zwift Click 3C4D" configured for Zwift Protocol.',
        ),
      ).toBe(EntryType.BLE);
      expect(
        getEntryType(
          "[1234567890] ZP Input: Zwift Ride 5E6F (0x5E6F7A8B) [BLE]",
        ),
      ).toBe(EntryType.BLE);
    });
  });

  describe("existing classification behavior", () => {
    it("should classify ANT lines correctly", () => {
      const antLines: string[] = [
        "[1234567890] [ANT] Device pairing started",
        "[1234567891] [ant] Channel opened",
        "[1234567892] [ANT_IMPORTANT] Transfer completed",
        "[1234567893] ant device detected",
        "[1234567894] calibration mode active [ant]",
      ];

      antLines.forEach((line) => {
        expect(getEntryType(line)).toBe(EntryType.ANT);
      });
    });

    it("should classify BLE lines correctly", () => {
      const bleLines: string[] = [
        "[1234567890] [BLE] Device connected",
        "[1234567891] [ble] Connection established",
        "[1234567892] [bleDevice] Pairing started",
        "[1234567893] [ble (zc)] Companion app connection",
        "[1234567894] [ble (lan)] Local area network connection",
        "[1234567895] device (ble) connected",
      ];

      bleLines.forEach((line) => {
        expect(getEntryType(line)).toBe(EntryType.BLE);
      });
    });

    it("should exclude BLE lines with 'unable' keyword", () => {
      const unableBleLines: string[] = [
        "[1234567890] [BLE] Device unable to connect",
        "[1234567891] unable to establish ble connection",
      ];

      unableBleLines.forEach((line) => {
        expect(getEntryType(line)).not.toBe(EntryType.BLE);
        // These should fall through to OTHER classification
        expect(getEntryType(line)).toBe(EntryType.OTHER);
      });
    });

    it("should classify NETWORK lines correctly", () => {
      const networkLines: string[] = [
        "[1234567890] [info] TCP connection established",
        "[1234567891] [warn] UDP timeout detected",
        "[1234567892] [error] Connection failed",
        "[1234567893] [znet] Network call unsuccessful",
        "[1234567894] connectionmanager Server disconnected",
        "[1234567895] info network activity detected",
      ];

      networkLines.forEach((line) => {
        expect(getEntryType(line)).toBe(EntryType.NETWORK);
      });
    });

    it("should classify FPS lines correctly", () => {
      const fpsLines: string[] = [
        "[1234567890] fps 60.5 stable",
        "[1234567891] [graphics] fps counter updated",
        "[1234567892] performance fps measurement",
      ];

      fpsLines.forEach((line) => {
        expect(getEntryType(line)).toBe(EntryType.FPS);
      });
    });

    it("should classify FTMS lines correctly", () => {
      const ftmsLines: string[] = [
        "[1234567890] [ftms] Trainer communication",
        "[1234567891] ftms protocol activated",
        "[1234567892] FTMS device detected",
      ];

      ftmsLines.forEach((line) => {
        expect(getEntryType(line)).toBe(EntryType.FTMS);
      });
    });

    it("should classify unmatched lines as OTHER", () => {
      const otherLines: string[] = [
        "[1234567890] System startup completed",
        "[1234567891] [unknown] Unrecognized protocol",
        "[1234567892] Random log message",
        "Invalid log format without timestamp",
        "[1234567893] [graphics] OpenGL initialized",
      ];

      otherLines.forEach((line) => {
        expect(getEntryType(line)).toBe(EntryType.OTHER);
      });
    });
  });

  describe("priority order verification", () => {
    it("should respect the correct priority order", () => {
      // device paired over the network - should be ZP_OVER_IP
      expect(
        getEntryType(
          "[1234567890] Power: KICKR CORE 1A2B (0x1A2B3C4D) [ZP_OVER_IP]",
        ),
      ).toBe(EntryType.ZP_OVER_IP);

      // ANT - should be ANT
      expect(getEntryType("[1234567890] [ANT] test")).toBe(EntryType.ANT);

      // BLE - should be BLE
      expect(getEntryType("[1234567890] [BLE] test")).toBe(EntryType.BLE);

      // FPS - should be FPS
      expect(getEntryType("[1234567890] fps test")).toBe(EntryType.FPS);

      // FTMS - should be FTMS
      expect(getEntryType("[1234567890] [ftms] test")).toBe(EntryType.FTMS);

      // NETWORK - should be NETWORK
      expect(getEntryType("[1234567890] info test")).toBe(EntryType.NETWORK);
    });
  });

  describe("edge cases", () => {
    it("should handle empty and malformed lines", () => {
      const edgeCaseLines: string[] = [
        "",
        "   ",
        "[",
        "]",
        "[]",
        "[1234567890]",
        "[1234567890] ",
        "no timestamp format",
      ];

      edgeCaseLines.forEach((line) => {
        expect(getEntryType(line)).toBe(EntryType.OTHER);
      });
    });

    it("should handle case sensitivity correctly", () => {
      expect(
        getEntryType(
          "[1234567890] power: kickr core 1a2b (0x1a2b3c4d) [zp_over_ip]",
        ),
      ).toBe(EntryType.ZP_OVER_IP);

      // Other patterns should also be case-insensitive
      expect(getEntryType("[1234567890] [ant] test")).toBe(EntryType.ANT);
      expect(getEntryType("[1234567890] [ANT] test")).toBe(EntryType.ANT);
      expect(getEntryType("[1234567890] [ble] test")).toBe(EntryType.BLE);
      expect(getEntryType("[1234567890] [BLE] test")).toBe(EntryType.BLE);
    });

    it("should handle lines with multiple potential classifications", () => {
      // ANT is checked before BLE
      expect(
        getEntryType("[1234567892] [ANT] [BLE] dual protocol message"),
      ).toBe(EntryType.ANT);
      expect(getEntryType("[1234567893] info network message")).toBe(
        EntryType.NETWORK,
      );
    });
  });
});
