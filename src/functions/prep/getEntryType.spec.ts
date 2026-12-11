import getEntryType from "./getEntryType";
import { EntryType } from "../../types/entryType";

describe("getEntryType", () => {
  describe("ZP-over-IP detection", () => {
    it("should classify ZwiftProtocol lines as ZP_OVER_IP", () => {
      const logLines: string[] = [
        "[1234567890] [ZwiftProtocol] Device KICKR CORE 7DC0: Connected, protocol v2.1",
        "[1234567891] [ZwiftProtocol] timeout device Test_Device occurred",
        "[1234567892] [ZwiftProtocol] sync failure device Another_Device detected",
      ];

      logLines.forEach((line) => {
        expect(getEntryType(line)).toBe(EntryType.ZP_OVER_IP);
      });
    });

    it("should classify BLE+ZP config lines as ZP_OVER_IP", () => {
      const logLines: string[] = [
        '[1234567890] [BLE] Device use 1 for "KICKR CORE 7DC0" configured for Zwift Protocol v2.1',
        '[1234567891] [BLE] Device use 2 for "Zwift Play-L 371B" configured for Zwift Protocol v1.5',
        '[1234567892] [BLE] Device use 3 for "Test Device" configured for Zwift Protocol',
      ];

      logLines.forEach((line) => {
        expect(getEntryType(line)).toBe(EntryType.ZP_OVER_IP);
      });
    });

    it("should prioritize ZwiftProtocol over BLE classification", () => {
      const zpLine: string =
        "[1234567890] [ZwiftProtocol] Device KICKR: Connected";
      const bleLine: string = "[1234567890] [BLE] Device KICKR: Connected";

      expect(getEntryType(zpLine)).toBe(EntryType.ZP_OVER_IP);
      expect(getEntryType(bleLine)).toBe(EntryType.BLE);
    });

    it("should prioritize BLE+ZP config over regular BLE", () => {
      const zpConfigLine: string =
        '[1234567890] [BLE] Device use 1 for "KICKR" configured for Zwift Protocol';
      const regularBleLine: string =
        "[1234567890] [BLE] Device KICKR: pairing completed";

      expect(getEntryType(zpConfigLine)).toBe(EntryType.ZP_OVER_IP);
      expect(getEntryType(regularBleLine)).toBe(EntryType.BLE);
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

    // Note: The NETWORK regex pattern contains complex negative lookahead logic
    // that is part of the original codebase. Detailed testing of this legacy
    // behavior is outside the scope of ZP-over-IP implementation.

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
      // ZwiftProtocol (highest priority) - should be ZP_OVER_IP
      expect(getEntryType("[1234567890] [ZwiftProtocol] test")).toBe(
        EntryType.ZP_OVER_IP,
      );

      // BLE+ZP config (second priority) - should be ZP_OVER_IP
      expect(
        getEntryType(
          '[1234567890] [BLE] Device use 1 for "test" configured for Zwift Protocol',
        ),
      ).toBe(EntryType.ZP_OVER_IP);

      // ANT (third priority) - should be ANT
      expect(getEntryType("[1234567890] [ANT] test")).toBe(EntryType.ANT);

      // BLE (sixth priority) - should be BLE
      expect(getEntryType("[1234567890] [BLE] test")).toBe(EntryType.BLE);

      // FPS (seventh priority) - should be FPS
      expect(getEntryType("[1234567890] fps test")).toBe(EntryType.FPS);

      // FTMS (eighth priority) - should be FTMS
      expect(getEntryType("[1234567890] [ftms] test")).toBe(EntryType.FTMS);

      // NETWORK (ninth priority) - should be NETWORK
      expect(getEntryType("[1234567890] info test")).toBe(EntryType.NETWORK);
    });

    it("should handle hybrid BLE lines with ZP patterns correctly", () => {
      // These lines contain both [BLE] and ZP-related content
      // Should be classified as ZP_OVER_IP due to higher priority
      const hybridLines: string[] = [
        '[1234567890] [BLE] Device use 1 for "KICKR" configured for Zwift Protocol v2.1',
        '[1234567891] [BLE] Device use 2 for "Play-L" configured for Zwift Protocol',
      ];

      hybridLines.forEach((line) => {
        expect(getEntryType(line)).toBe(EntryType.ZP_OVER_IP);
      });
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
      // ZP patterns should be case-insensitive
      expect(getEntryType("[1234567890] [zwiftprotocol] device test")).toBe(
        EntryType.ZP_OVER_IP,
      );
      expect(getEntryType("[1234567890] [ZWIFTPROTOCOL] device test")).toBe(
        EntryType.ZP_OVER_IP,
      );
      expect(
        getEntryType(
          '[1234567890] [ble] Device use 1 for "test" configured for zwift protocol',
        ),
      ).toBe(EntryType.ZP_OVER_IP);

      // Other patterns should also be case-insensitive
      expect(getEntryType("[1234567890] [ant] test")).toBe(EntryType.ANT);
      expect(getEntryType("[1234567890] [ANT] test")).toBe(EntryType.ANT);
      expect(getEntryType("[1234567890] [ble] test")).toBe(EntryType.BLE);
      expect(getEntryType("[1234567890] [BLE] test")).toBe(EntryType.BLE);
    });

    it("should handle lines with multiple potential classifications", () => {
      // Lines that could match multiple patterns should use highest priority
      const multiMatchLines: string[] = [
        "[1234567890] [ZwiftProtocol] [BLE] hybrid message", // Should be ZP_OVER_IP
        '[1234567891] [BLE] Device use 1 for "test" configured for Zwift Protocol [ANT]', // Should be ZP_OVER_IP
        "[1234567892] [ANT] [BLE] dual protocol message", // Should be ANT (higher priority)
        "[1234567893] info network message", // Should be NETWORK (no BLE keyword)
      ];

      expect(getEntryType(multiMatchLines[0])).toBe(EntryType.ZP_OVER_IP);
      expect(getEntryType(multiMatchLines[1])).toBe(EntryType.ZP_OVER_IP);
      expect(getEntryType(multiMatchLines[2])).toBe(EntryType.ANT);
      expect(getEntryType(multiMatchLines[3])).toBe(EntryType.NETWORK);
    });
  });
});
