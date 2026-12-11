import { DataSeries } from "../../types/dataSeries";
import { ZpError, ZpErrorType } from "../../types/zpError";
import { Expressions } from "../extractor/expressions";

interface ZpErrorParsingResult {
  errors: ZpError[];
  timeSeries: DataSeries;
  errorCounts: Record<ZpErrorType, number>;
  parseErrors: string[];
}

/**
 * Parses ZP-over-IP errors from log entries and generates time-series data
 * Handles timeout, sync failure, decryption, and status errors
 */
class ZpErrorParser {
  /**
   * Parses ZP errors from an array of log lines and generates time-series data
   */
  public static parseZpErrors(logLines: string[]): ZpErrorParsingResult {
    const errors: ZpError[] = [];
    const parseErrors: string[] = [];
    const errorCounts: Record<ZpErrorType, number> = {
      [ZpErrorType.TIMEOUT]: 0,
      [ZpErrorType.SYNC_FAILURE]: 0,
      [ZpErrorType.DECRYPTION_ERROR]: 0,
      [ZpErrorType.STATUS_FAILURE]: 0,
    };

    // Parse all errors from log lines
    for (const line of logLines) {
      try {
        const error: ZpError | null = this.parseZpErrorFromLine(line);
        if (error) {
          errors.push(error);
          errorCounts[error.errorType]++;
        }
      } catch (parseError) {
        parseErrors.push(
          `Error parsing ZP error from line: ${line.substring(0, 100)}... - ${parseError}`,
        );
      }
    }

    // Generate time-series data structure
    const timeSeries: DataSeries = this.generateTimeSeriesData(errors);

    return {
      errors,
      timeSeries,
      errorCounts,
      parseErrors,
    };
  }

  /**
   * Parses a single ZP error from a log line
   */
  private static parseZpErrorFromLine(line: string): ZpError | null {
    // Try each error type pattern
    const errorTypes: Array<{ type: ZpErrorType; pattern: RegExp }> = [
      { type: ZpErrorType.TIMEOUT, pattern: Expressions.zpTimeout.expression },
      {
        type: ZpErrorType.SYNC_FAILURE,
        pattern: Expressions.zpSyncFailure.expression,
      },
      {
        type: ZpErrorType.DECRYPTION_ERROR,
        pattern: Expressions.zpDecryptionError.expression,
      },
      {
        type: ZpErrorType.STATUS_FAILURE,
        pattern: Expressions.zpStatusFailure.expression,
      },
    ];

    for (const { type, pattern } of errorTypes) {
      const match: RegExpMatchArray | null = line.match(pattern);
      if (match) {
        return this.createZpError(line, type, match);
      }
    }

    return null;
  }

  /**
   * Creates a ZpError object from a regex match
   */
  private static createZpError(
    line: string,
    errorType: ZpErrorType,
    match: RegExpMatchArray,
  ): ZpError | null {
    try {
      const timestamp: number = parseInt(match[1], 10);
      const deviceName: string = match[2];

      if (isNaN(timestamp)) {
        return null;
      }

      if (!deviceName || deviceName.trim().length === 0) {
        return null;
      }

      // Extract additional metadata from the line
      const metadata: ZpError["metadata"] = this.extractErrorMetadata(
        line,
        errorType,
      );

      return {
        timestamp,
        deviceName: deviceName.trim(),
        errorType,
        metadata,
      };
    } catch {
      return null;
    }
  }

  /**
   * Extracts additional metadata from error lines
   */
  private static extractErrorMetadata(
    line: string,
    errorType: ZpErrorType,
  ): ZpError["metadata"] {
    const metadata: ZpError["metadata"] = {};

    // Extract object ID if present
    const objectIdPattern: RegExp = /object\s+(\d+)/i;
    const objectIdMatch: RegExpMatchArray | null = line.match(objectIdPattern);
    if (objectIdMatch) {
      metadata.objectId = parseInt(objectIdMatch[1], 10);
    }

    // Extract attempt count if present
    const attemptPattern: RegExp = /attempt\s+(\d+)/i;
    const attemptMatch: RegExpMatchArray | null = line.match(attemptPattern);
    if (attemptMatch) {
      metadata.attempts = parseInt(attemptMatch[1], 10);
    }

    // Extract specific error messages based on type
    switch (errorType) {
      case ZpErrorType.TIMEOUT: {
        const timeoutPattern: RegExp = /timeout.*?(\d+)ms/i;
        const timeoutMatch: RegExpMatchArray | null =
          line.match(timeoutPattern);
        if (timeoutMatch) {
          metadata.message = `Timeout after ${timeoutMatch[1]}ms`;
        }
        break;
      }

      case ZpErrorType.SYNC_FAILURE:
        if (line.toLowerCase().includes("retries exceeded")) {
          metadata.message = "Maximum retries exceeded";
        } else if (line.toLowerCase().includes("sequence mismatch")) {
          metadata.message = "Sequence number mismatch";
        }
        break;

      case ZpErrorType.DECRYPTION_ERROR:
        if (line.toLowerCase().includes("key")) {
          metadata.message = "Encryption key error";
        } else if (line.toLowerCase().includes("checksum")) {
          metadata.message = "Checksum validation failed";
        }
        break;

      case ZpErrorType.STATUS_FAILURE:
        if (line.toLowerCase().includes("unavailable")) {
          metadata.message = "Device unavailable";
        } else if (line.toLowerCase().includes("busy")) {
          metadata.message = "Device busy";
        }
        break;
    }

    // If no specific message was extracted, use a generic one
    if (!metadata.message) {
      metadata.message = `${errorType} error occurred`;
    }

    return metadata;
  }

  /**
   * Generates time-series data structure matching existing pattern (like DataSeries)
   */
  private static generateTimeSeriesData(errors: ZpError[]): DataSeries {
    if (errors.length === 0) {
      return {
        columns: ["timestamp", "count"],
        points: [],
      };
    }

    // Sort errors by timestamp
    const sortedErrors: ZpError[] = [...errors].sort(
      (a, b) => a.timestamp - b.timestamp,
    );

    // Group errors by timestamp (in case multiple errors occur at the same time)
    const timeGroups: Map<number, number> = new Map<number, number>();

    for (const error of sortedErrors) {
      const count: number = timeGroups.get(error.timestamp) || 0;
      timeGroups.set(error.timestamp, count + 1);
    }

    // Convert to DataSeries format
    const points: [number, number][] = Array.from(timeGroups.entries())
      .sort(([a], [b]) => a - b)
      .map(([timestamp, count]) => [timestamp, count]);

    return {
      columns: ["timestamp", "count"],
      points,
    };
  }

  /**
   * Generates time-series data for a specific error type
   */
  public static generateErrorTypeTimeSeries(
    errors: ZpError[],
    errorType: ZpErrorType,
  ): DataSeries {
    const filteredErrors: ZpError[] = errors.filter(
      (error) => error.errorType === errorType,
    );
    return this.generateTimeSeriesData(filteredErrors);
  }

  /**
   * Generates time-series data for a specific device
   */
  public static generateDeviceErrorTimeSeries(
    errors: ZpError[],
    deviceName: string,
  ): DataSeries {
    const filteredErrors: ZpError[] = errors.filter(
      (error) => error.deviceName === deviceName,
    );
    return this.generateTimeSeriesData(filteredErrors);
  }

  /**
   * Groups errors by device name
   */
  public static groupErrorsByDevice(errors: ZpError[]): Map<string, ZpError[]> {
    const deviceGroups: Map<string, ZpError[]> = new Map<string, ZpError[]>();

    for (const error of errors) {
      const deviceErrors: ZpError[] = deviceGroups.get(error.deviceName) || [];
      deviceErrors.push(error);
      deviceGroups.set(error.deviceName, deviceErrors);
    }

    return deviceGroups;
  }

  /**
   * Groups errors by error type
   */
  public static groupErrorsByType(
    errors: ZpError[],
  ): Map<ZpErrorType, ZpError[]> {
    const typeGroups: Map<ZpErrorType, ZpError[]> = new Map<
      ZpErrorType,
      ZpError[]
    >();

    for (const error of errors) {
      const typeErrors: ZpError[] = typeGroups.get(error.errorType) || [];
      typeErrors.push(error);
      typeGroups.set(error.errorType, typeErrors);
    }

    return typeGroups;
  }

  /**
   * Calculates error statistics for analysis
   */
  public static calculateErrorStatistics(errors: ZpError[]): {
    totalErrors: number;
    errorsByType: Record<ZpErrorType, number>;
    errorsByDevice: Map<string, number>;
    errorRate: number; // errors per minute
    timeSpan: number; // milliseconds between first and last error
  } {
    if (errors.length === 0) {
      return {
        totalErrors: 0,
        errorsByType: {
          [ZpErrorType.TIMEOUT]: 0,
          [ZpErrorType.SYNC_FAILURE]: 0,
          [ZpErrorType.DECRYPTION_ERROR]: 0,
          [ZpErrorType.STATUS_FAILURE]: 0,
        },
        errorsByDevice: new Map(),
        errorRate: 0,
        timeSpan: 0,
      };
    }

    const errorsByType: Record<ZpErrorType, number> = {
      [ZpErrorType.TIMEOUT]: 0,
      [ZpErrorType.SYNC_FAILURE]: 0,
      [ZpErrorType.DECRYPTION_ERROR]: 0,
      [ZpErrorType.STATUS_FAILURE]: 0,
    };

    const errorsByDevice: Map<string, number> = new Map<string, number>();

    // Count errors by type and device
    for (const error of errors) {
      errorsByType[error.errorType]++;

      const deviceCount: number = errorsByDevice.get(error.deviceName) || 0;
      errorsByDevice.set(error.deviceName, deviceCount + 1);
    }

    // Calculate time span and error rate
    const timestamps: number[] = errors
      .map((e) => e.timestamp)
      .sort((a, b) => a - b);
    const timeSpan: number = timestamps[timestamps.length - 1] - timestamps[0];
    const errorRate: number =
      timeSpan > 0 ? (errors.length / timeSpan) * 60000 : 0; // errors per minute

    return {
      totalErrors: errors.length,
      errorsByType,
      errorsByDevice,
      errorRate,
      timeSpan,
    };
  }

  /**
   * Merges multiple ZP error arrays, removing duplicates
   */
  public static mergeZpErrors(errorArrays: ZpError[][]): ZpError[] {
    const errorMap: Map<string, ZpError> = new Map<string, ZpError>();

    for (const errors of errorArrays) {
      for (const error of errors) {
        // Create unique key based on timestamp, device, and error type
        const key: string = `${error.timestamp}-${error.deviceName}-${error.errorType}`;

        // Only add if not already present (avoid duplicates)
        if (!errorMap.has(key)) {
          errorMap.set(key, error);
        }
      }
    }

    // Sort by timestamp
    return Array.from(errorMap.values()).sort(
      (a, b) => a.timestamp - b.timestamp,
    );
  }
}

export { ZpErrorParser, ZpErrorParsingResult };
