import { ZpErrorParser, ZpErrorParsingResult } from "./parseZpErrors";
import { ZpErrorType } from "../../types/zpError";
import { DataSeries } from "../../types/dataSeries";

describe("ZpErrorParser", () => {
  describe("parseZpErrors", () => {
    it("should parse timeout errors correctly", () => {
      const logLines: string[] = [
        "[1234567890] [ZwiftProtocol] timeout occurred device KICKR_CORE_7DC0 after 5000ms",
        "[1234567891] [ZwiftProtocol] timeout device Zwift_Play-L error",
      ];

      const result: ZpErrorParsingResult =
        ZpErrorParser.parseZpErrors(logLines);

      expect(result.errors).toHaveLength(2);
      expect(result.parseErrors).toHaveLength(0);
      expect(result.errorCounts[ZpErrorType.TIMEOUT]).toBe(2);
      expect(result.errorCounts[ZpErrorType.SYNC_FAILURE]).toBe(0);

      // Check first timeout error
      expect(result.errors[0].errorType).toBe(ZpErrorType.TIMEOUT);
      expect(result.errors[0].deviceName).toBe("KICKR_CORE_7DC0");
      expect(result.errors[0].timestamp).toBe(1234567890);
      expect(result.errors[0].metadata?.message).toContain("5000ms");

      // Check second timeout error
      expect(result.errors[1].errorType).toBe(ZpErrorType.TIMEOUT);
      expect(result.errors[1].deviceName).toBe("Zwift_Play-L");
      expect(result.errors[1].timestamp).toBe(1234567891);
    });

    it("should parse sync failure errors correctly", () => {
      const logLines: string[] = [
        "[1234567892] [ZwiftProtocol] retries exceeded sync failed device Test_Device",
        "[1234567893] [ZwiftProtocol] sequence mismatch sync failure device Another_Device",
      ];

      const result: ZpErrorParsingResult =
        ZpErrorParser.parseZpErrors(logLines);

      expect(result.errors).toHaveLength(2);
      expect(result.errorCounts[ZpErrorType.SYNC_FAILURE]).toBe(2);

      expect(result.errors[0].errorType).toBe(ZpErrorType.SYNC_FAILURE);
      expect(result.errors[0].deviceName).toBe("Test_Device");
      expect(result.errors[0].metadata?.message).toBe(
        "Maximum retries exceeded",
      );

      expect(result.errors[1].errorType).toBe(ZpErrorType.SYNC_FAILURE);
      expect(result.errors[1].deviceName).toBe("Another_Device");
      expect(result.errors[1].metadata?.message).toBe(
        "Sequence number mismatch",
      );
    });

    it("should parse decryption errors correctly", () => {
      const logLines: string[] = [
        "[1234567894] [ZwiftProtocol] key invalid decryption error device Secure_Device",
        "[1234567895] [ZwiftProtocol] checksum failed decryption error device Data_Device",
      ];

      const result: ZpErrorParsingResult =
        ZpErrorParser.parseZpErrors(logLines);

      expect(result.errors).toHaveLength(2);
      expect(result.errorCounts[ZpErrorType.DECRYPTION_ERROR]).toBe(2);

      expect(result.errors[0].errorType).toBe(ZpErrorType.DECRYPTION_ERROR);
      expect(result.errors[0].deviceName).toBe("Secure_Device");
      expect(result.errors[0].metadata?.message).toBe("Encryption key error");

      expect(result.errors[1].errorType).toBe(ZpErrorType.DECRYPTION_ERROR);
      expect(result.errors[1].deviceName).toBe("Data_Device");
      expect(result.errors[1].metadata?.message).toBe(
        "Checksum validation failed",
      );
    });

    it("should parse status failure errors correctly", () => {
      const logLines: string[] = [
        "[1234567896] [ZwiftProtocol] device busy status failed device Busy_Device",
        "[1234567897] [ZwiftProtocol] device unavailable status failed device Offline_Device",
      ];

      const result: ZpErrorParsingResult =
        ZpErrorParser.parseZpErrors(logLines);

      expect(result.errors).toHaveLength(2);
      expect(result.errorCounts[ZpErrorType.STATUS_FAILURE]).toBe(2);

      expect(result.errors[0].errorType).toBe(ZpErrorType.STATUS_FAILURE);
      expect(result.errors[0].deviceName).toBe("Busy_Device");
      expect(result.errors[0].metadata?.message).toBe("Device busy");

      expect(result.errors[1].errorType).toBe(ZpErrorType.STATUS_FAILURE);
      expect(result.errors[1].deviceName).toBe("Offline_Device");
      expect(result.errors[1].metadata?.message).toBe("Device unavailable");
    });

    it("should generate time-series data correctly", () => {
      const logLines: string[] = [
        "[1234567890] [ZwiftProtocol] error timeout device Test_Device",
        "[1234567891] [ZwiftProtocol] occurred sync failure device Test_Device",
        "[1234567892] [ZwiftProtocol] error timeout device Test_Device",
        "[1234567892] [ZwiftProtocol] occurred decryption error device Another_Device", // Same timestamp
      ];

      const result: ZpErrorParsingResult =
        ZpErrorParser.parseZpErrors(logLines);

      expect(result.errors).toHaveLength(4);

      // Check time-series structure
      expect(result.timeSeries.columns).toEqual(["timestamp", "count"]);
      expect(result.timeSeries.points!).toHaveLength(3); // Three distinct timestamps

      // Check time-series points are sorted by timestamp
      expect(result.timeSeries.points![0]).toEqual([1234567890, 1]); // First error
      expect(result.timeSeries.points![1]).toEqual([1234567891, 1]); // Second error
      expect(result.timeSeries.points![2]).toEqual([1234567892, 2]); // Two errors at same time
    });

    it("should handle empty input gracefully", () => {
      const result: ZpErrorParsingResult = ZpErrorParser.parseZpErrors([]);

      expect(result.errors).toHaveLength(0);
      expect(result.parseErrors).toHaveLength(0);
      expect(result.timeSeries.columns).toEqual(["timestamp", "count"]);
      expect(result.timeSeries.points!).toHaveLength(0);
      expect(result.errorCounts[ZpErrorType.TIMEOUT]).toBe(0);
    });

    it("should handle invalid log lines gracefully", () => {
      const logLines: string[] = [
        "invalid log line",
        "[1234567890] [BLE] Some BLE line",
        "[1234567890] [ANT] ANT line",
        "[1234567891] [ZwiftProtocol] error timeout device Test_Device",
      ];

      const result: ZpErrorParsingResult =
        ZpErrorParser.parseZpErrors(logLines);

      expect(result.errors).toHaveLength(1);
      expect(result.errors[0].errorType).toBe(ZpErrorType.TIMEOUT);
      expect(result.parseErrors).toHaveLength(0); // Invalid lines are silently ignored
    });

    it("should extract metadata correctly", () => {
      const logLines: string[] = [
        "[1234567890] [ZwiftProtocol] object 12345 attempt 3 timeout device Test",
        "[1234567891] [ZwiftProtocol] object 67890 decryption error device Test",
      ];

      const result: ZpErrorParsingResult =
        ZpErrorParser.parseZpErrors(logLines);

      expect(result.errors).toHaveLength(2);

      // Check first error metadata
      expect(result.errors[0].metadata?.objectId).toBe(12345);
      expect(result.errors[0].metadata?.attempts).toBe(3);

      // Check second error metadata
      expect(result.errors[1].metadata?.objectId).toBe(67890);
      expect(result.errors[1].metadata?.attempts).toBeUndefined();
    });

    it("should handle malformed error lines gracefully", () => {
      const logLines: string[] = [
        "[invalid] [ZwiftProtocol] timeout error",
        "[1234567890] [ZwiftProtocol] error timeout device ", // Empty device name
        "[1234567891] [ZwiftProtocol] type unknown error device Test_Device",
      ];

      const result: ZpErrorParsingResult =
        ZpErrorParser.parseZpErrors(logLines);

      // Should not create errors for malformed lines
      expect(result.errors).toHaveLength(0);
      expect(result.parseErrors).toHaveLength(0);
    });
  });

  describe("generateErrorTypeTimeSeries", () => {
    it("should filter errors by type correctly", () => {
      const errors = [
        {
          timestamp: 1000,
          deviceName: "Device1",
          errorType: ZpErrorType.TIMEOUT,
          metadata: {},
        },
        {
          timestamp: 2000,
          deviceName: "Device2",
          errorType: ZpErrorType.SYNC_FAILURE,
          metadata: {},
        },
        {
          timestamp: 3000,
          deviceName: "Device1",
          errorType: ZpErrorType.TIMEOUT,
          metadata: {},
        },
      ];

      const timeoutSeries: DataSeries =
        ZpErrorParser.generateErrorTypeTimeSeries(errors, ZpErrorType.TIMEOUT);
      const syncSeries: DataSeries = ZpErrorParser.generateErrorTypeTimeSeries(
        errors,
        ZpErrorType.SYNC_FAILURE,
      );

      expect(timeoutSeries.points).toHaveLength(2);
      expect(timeoutSeries.points).toEqual([
        [1000, 1],
        [3000, 1],
      ]);

      expect(syncSeries.points).toHaveLength(1);
      expect(syncSeries.points).toEqual([[2000, 1]]);
    });
  });

  describe("generateDeviceErrorTimeSeries", () => {
    it("should filter errors by device correctly", () => {
      const errors = [
        {
          timestamp: 1000,
          deviceName: "Device1",
          errorType: ZpErrorType.TIMEOUT,
          metadata: {},
        },
        {
          timestamp: 2000,
          deviceName: "Device2",
          errorType: ZpErrorType.TIMEOUT,
          metadata: {},
        },
        {
          timestamp: 3000,
          deviceName: "Device1",
          errorType: ZpErrorType.SYNC_FAILURE,
          metadata: {},
        },
      ];

      const device1Series: DataSeries =
        ZpErrorParser.generateDeviceErrorTimeSeries(errors, "Device1");
      const device2Series: DataSeries =
        ZpErrorParser.generateDeviceErrorTimeSeries(errors, "Device2");

      expect(device1Series.points).toHaveLength(2);
      expect(device1Series.points).toEqual([
        [1000, 1],
        [3000, 1],
      ]);

      expect(device2Series.points).toHaveLength(1);
      expect(device2Series.points).toEqual([[2000, 1]]);
    });
  });

  describe("groupErrorsByDevice", () => {
    it("should group errors by device name correctly", () => {
      const errors = [
        {
          timestamp: 1000,
          deviceName: "Device1",
          errorType: ZpErrorType.TIMEOUT,
          metadata: {},
        },
        {
          timestamp: 2000,
          deviceName: "Device2",
          errorType: ZpErrorType.TIMEOUT,
          metadata: {},
        },
        {
          timestamp: 3000,
          deviceName: "Device1",
          errorType: ZpErrorType.SYNC_FAILURE,
          metadata: {},
        },
      ];

      const grouped = ZpErrorParser.groupErrorsByDevice(errors);

      expect(grouped.size).toBe(2);
      expect(grouped.get("Device1")).toHaveLength(2);
      expect(grouped.get("Device2")).toHaveLength(1);
      expect(grouped.get("Device1")?.[0].errorType).toBe(ZpErrorType.TIMEOUT);
      expect(grouped.get("Device1")?.[1].errorType).toBe(
        ZpErrorType.SYNC_FAILURE,
      );
    });
  });

  describe("groupErrorsByType", () => {
    it("should group errors by error type correctly", () => {
      const errors = [
        {
          timestamp: 1000,
          deviceName: "Device1",
          errorType: ZpErrorType.TIMEOUT,
          metadata: {},
        },
        {
          timestamp: 2000,
          deviceName: "Device2",
          errorType: ZpErrorType.TIMEOUT,
          metadata: {},
        },
        {
          timestamp: 3000,
          deviceName: "Device1",
          errorType: ZpErrorType.SYNC_FAILURE,
          metadata: {},
        },
      ];

      const grouped = ZpErrorParser.groupErrorsByType(errors);

      expect(grouped.size).toBe(2);
      expect(grouped.get(ZpErrorType.TIMEOUT)).toHaveLength(2);
      expect(grouped.get(ZpErrorType.SYNC_FAILURE)).toHaveLength(1);
      expect(grouped.get(ZpErrorType.DECRYPTION_ERROR)).toBeUndefined();
    });
  });

  describe("calculateErrorStatistics", () => {
    it("should calculate statistics correctly", () => {
      const errors = [
        {
          timestamp: 1000,
          deviceName: "Device1",
          errorType: ZpErrorType.TIMEOUT,
          metadata: {},
        },
        {
          timestamp: 2000,
          deviceName: "Device2",
          errorType: ZpErrorType.TIMEOUT,
          metadata: {},
        },
        {
          timestamp: 3000,
          deviceName: "Device1",
          errorType: ZpErrorType.SYNC_FAILURE,
          metadata: {},
        },
        {
          timestamp: 61000,
          deviceName: "Device1",
          errorType: ZpErrorType.TIMEOUT,
          metadata: {},
        }, // 1 minute later
      ];

      const stats = ZpErrorParser.calculateErrorStatistics(errors);

      expect(stats.totalErrors).toBe(4);
      expect(stats.errorsByType[ZpErrorType.TIMEOUT]).toBe(3);
      expect(stats.errorsByType[ZpErrorType.SYNC_FAILURE]).toBe(1);
      expect(stats.errorsByDevice.get("Device1")).toBe(3);
      expect(stats.errorsByDevice.get("Device2")).toBe(1);
      expect(stats.timeSpan).toBe(60000); // 60 seconds
      expect(stats.errorRate).toBe(4); // 4 errors per minute
    });

    it("should handle empty errors array", () => {
      const stats = ZpErrorParser.calculateErrorStatistics([]);

      expect(stats.totalErrors).toBe(0);
      expect(stats.errorsByType[ZpErrorType.TIMEOUT]).toBe(0);
      expect(stats.errorsByDevice.size).toBe(0);
      expect(stats.errorRate).toBe(0);
      expect(stats.timeSpan).toBe(0);
    });
  });

  describe("mergeZpErrors", () => {
    it("should merge error arrays and remove duplicates", () => {
      const errors1 = [
        {
          timestamp: 1000,
          deviceName: "Device1",
          errorType: ZpErrorType.TIMEOUT,
          metadata: {},
        },
      ];

      const errors2 = [
        {
          timestamp: 1000,
          deviceName: "Device1",
          errorType: ZpErrorType.TIMEOUT,
          metadata: {},
        }, // Duplicate
        {
          timestamp: 2000,
          deviceName: "Device2",
          errorType: ZpErrorType.SYNC_FAILURE,
          metadata: {},
        },
      ];

      const merged = ZpErrorParser.mergeZpErrors([errors1, errors2]);

      expect(merged).toHaveLength(2); // Duplicate removed
      expect(merged[0].timestamp).toBe(1000);
      expect(merged[1].timestamp).toBe(2000);
      // Should be sorted by timestamp
      expect(merged[0].timestamp).toBeLessThanOrEqual(merged[1].timestamp);
    });

    it("should handle empty arrays", () => {
      const merged = ZpErrorParser.mergeZpErrors([[], []]);
      expect(merged).toHaveLength(0);
    });
  });
});
