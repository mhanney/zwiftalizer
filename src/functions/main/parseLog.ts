import { MILLISECONDS_IN_A_SECOND, VERSION } from "../../constants";
import {
  parseSession,
  Session,
  EntryType,
  parseSystem,
  parseActivities,
  System,
  parseAntDevices,
  Report,
  epochify,
  normalize,
  mapEntries,
  Activity,
} from "../../index";
import { ParseLogOptions, ProgressStage } from "../../types/progress";
import { ProgressManager } from "../progress/ProgressManager";
import { parseRxFails } from "../ant/parseRxFails";
import { parseAntDisconnects } from "../ant/parseAntDisconnects";
import { parseAntFetTransferFails } from "../ant/parseAntFetTransferFails";
import { parseWorldClockOffsets } from "../network/parseWorldClockOffsets";
import timeAxis from "../format/timeAxis";
import { parseFps } from "../graphics/parseFps";
import { parseNetwork } from "../network/parseNetwork";
import { Network } from "../../types/network";
import { parseBleDisconnects } from "../ble/parseBleDisconnects";
import { parseBleDevices } from "../ble/parseBleDevices";
import { Expressions } from "../extractor/expressions";
import { parseLatencyThresholdTests } from "../network/parseLatencyThresholdTests";
import { DevicePairing } from "../../types/devicePairing";
import { PairingType } from "../../types/pairingType";
import { parseBleFtmsResends } from "../ble/parseBleFtmsResends";
import { parseBleFtmsTrainerResets } from "../ble/parseBleFtmsTrainerResets";
import { parseCompanionAppConnectionAttempts } from "../companion/parseCompanionAppConnectionAttempts";
import { ZpDeviceParser, ZpDeviceParsingResult } from "../zp/parseZpDevices";
import { ZpErrorParser, ZpErrorParsingResult } from "../zp/parseZpErrors";
import { DataSeries } from "../../types/dataSeries";

/**
 * Helper function to extract timestamps from a DataSeries
 * Works with both compressed format and traditional points array
 */
function getTimestampsFromDataSeries(dataSeries?: DataSeries): number[] {
  if (!dataSeries) {
    return [];
  }

  // Handle compressed format
  if (dataSeries.compressed) {
    const { startTime, interval, count } = dataSeries.compressed;
    const timestamps: number[] = [];
    for (let i: number = 0; i < count; i++) {
      timestamps.push(startTime + i * interval);
    }
    return timestamps;
  }

  // Handle traditional points array
  if (dataSeries.points) {
    return dataSeries.points.map((point: [number, number]) => point[0]);
  }

  return [];
}

/**
 * Helper function to convert DataSeries to points array format
 * Used when legacy code expects [number, number][] format
 */
function dataSeriesToPoints(dataSeries?: DataSeries): [number, number][] {
  if (!dataSeries) {
    return [];
  }

  // If already in points format, return it
  if (dataSeries.points) {
    return dataSeries.points;
  }

  // Convert compressed format to points array
  if (dataSeries.compressed) {
    const { startTime, interval, count, values } = dataSeries.compressed;
    const points: [number, number][] = [];
    for (let i: number = 0; i < count; i++) {
      const timestamp: number = startTime + i * interval;
      const value: number = values?.[i] ?? 0; // Use value from array or default to 0
      points.push([timestamp, value]);
    }
    return points;
  }

  return [];
}

// Synchronous parseLog for backward compatibility
function parseLog(log: string, id: string): Report;
// Async parseLog with progress support
function parseLog(
  log: string,
  id: string,
  options: ParseLogOptions,
): Promise<Report>;
// Implementation
function parseLog(
  log: string,
  id: string,
  options?: ParseLogOptions,
): Report | Promise<Report> {
  // If no progress options, use synchronous version
  if (!options?.progress?.callbacks) {
    return parseLogSync(log, id);
  }

  // Use async version with progress
  return parseLogAsync(log, id, options);
}

// Synchronous implementation (original logic)
function parseLogSync(log: string, id: string): Report {
  const logEntries: string[] = epochify(normalize(log));
  const mappedEntries: Map<EntryType, string[]> = mapEntries(logEntries);
  const bleLines: string[] = mappedEntries.get(EntryType.BLE) as string[];

  const system: System = parseSystem(
    mappedEntries.get(EntryType.OTHER) as string[],
  );
  const session: Session = parseSession(logEntries);

  session.antDevices = parseAntDevices(mappedEntries);
  session.bleDevicesNative = parseBleDevices(
    bleLines,
    Expressions.bleDeviceSelectedNative,
    PairingType.BLE_NATIVE,
  );
  session.bleDevicesCompanion = parseBleDevices(
    bleLines,
    Expressions.bleDeviceSelectedCompanionApp,
    PairingType.BLE_COMAPNION,
  );
  session.bleDevicesLan = parseBleDevices(
    bleLines,
    Expressions.bleDeviceSelectedLan,
    PairingType.BLE_LAN,
  );

  // Parse ZP-over-IP devices
  const zpLines: string[] = mappedEntries.get(EntryType.ZP_OVER_IP) as string[];
  if (zpLines && zpLines.length > 0) {
    const zpDeviceResult: ZpDeviceParsingResult =
      ZpDeviceParser.parseZpDevices(zpLines);
    session.zpDevices = zpDeviceResult.devices;
  } else {
    session.zpDevices = [];
  }

  const activities: Activity[] = parseActivities(
    logEntries,
    session.endTimestampMilliseconds,
  );

  activities.forEach((activity: Activity) => {
    const logSlice: string[] = logEntries.slice(
      activity.logStartLineIndex,
      activity.logEndLineIndex,
    );
    const mappedEntries: Map<EntryType, string[]> = mapEntries(logSlice);
    const bleLines: string[] = mappedEntries.get(EntryType.BLE) as string[];
    const ftmsLines: string[] = mappedEntries.get(EntryType.FTMS) as string[];
    const antLines: string[] = mappedEntries.get(EntryType.ANT) as string[];
    const netLines: string[] = mappedEntries.get(EntryType.NETWORK) as string[];
    const zpLines: string[] = mappedEntries.get(
      EntryType.ZP_OVER_IP,
    ) as string[];

    // Create xaxis for internal timestamp matching (needed for ANT device pairing)
    // timeAxis now returns DataSeries with either points or compressed format
    activity.xaxis = timeAxis(
      activity.startTimestampMilliseconds,
      activity.endTimestampMilliseconds,
      0,
      MILLISECONDS_IN_A_SECOND,
    );

    activity.fps = parseFps(mappedEntries.get(EntryType.FPS) as string[]);
    activity.antDisconnects = parseAntDisconnects(antLines);
    activity.antFetTransferFails = parseAntFetTransferFails(antLines);

    if (session.antDevices !== undefined) {
      const uniqueChannelIds: number[] = [
        ...new Set(
          session.antDevices.map((item: DevicePairing) => item.channelId),
        ),
      ] as number[];

      const axisTimestamps: number[] = [
        ...new Set(getTimestampsFromDataSeries(activity.xaxis)),
      ].map((timestamp: number) => Math.round(timestamp / 1000));

      uniqueChannelIds.forEach((channelId: number) => {
        let devices: DevicePairing[] = session.antDevices.filter(
          (device: DevicePairing) => {
            return (
              (device.channelId as number) === channelId &&
              axisTimestamps.includes(Math.round(device.timestamp / 1000))
            );
          },
        );

        if (devices.length === 0) {
          devices = session.antDevices;
        }

        const title: string[] = [];
        devices
          .filter((device: DevicePairing) => {
            return (device.channelId as number) === channelId;
          })
          .forEach((device: DevicePairing) => {
            const label: string = `${device.profile} - ${device.model}`;
            if (!title.includes(label)) {
              title.push(label);
            }
          });

        const seriesName: string = `Channel ${channelId} - ${title.join(", then ")}`;
        activity.antRxFailures.push(
          parseRxFails(
            mappedEntries.get(EntryType.ANT) as string[],
            channelId,
            seriesName,
            dataSeriesToPoints(activity.xaxis),
          ),
        );
      });
    }

    activity.bleDisconnects = parseBleDisconnects(bleLines);
    activity.bleFtmsResends = parseBleFtmsResends(ftmsLines);
    activity.bleFtmsTrainerResets = parseBleFtmsTrainerResets(ftmsLines);

    const network: Network = parseNetwork(netLines);

    activity.networkDisconnectsTcp = network.disconnectsTcp;
    activity.networkConnectionAttemptsUdp = network.connectionAttemptsUdp;
    activity.networkTimeoutsTcp = network.timeoutsTcp;
    activity.networkTimeoutsUdp = network.timeoutsUdp;
    activity.networkErrorsTcp = network.errorsTcp;
    activity.networkErrorsUdp = network.errorsUdp;
    activity.networkDisconnectsUdp = network.disconnectsUdp;
    activity.networkMetricsUdp = network.metricsUdp;

    activity.worldClockOffsets = parseWorldClockOffsets(netLines);
    activity.latencyTestFailures = parseLatencyThresholdTests(netLines);
    activity.companionAppConnectionAttempts =
      parseCompanionAppConnectionAttempts(netLines);

    // Parse ZP-over-IP errors for this activity
    if (zpLines && zpLines.length > 0) {
      const zpErrorResult: ZpErrorParsingResult =
        ZpErrorParser.parseZpErrors(zpLines);
      activity.zpErrors = zpErrorResult.timeSeries;
    }
  });

  // Remove xaxis from activities with no meaningful data to reduce file size
  // This is especially important for long sessions (phone left on) with no actual riding
  activities.forEach((activity) => {
    const hasMeaningfulData: boolean =
      (activity.fps?.points && activity.fps.points.length > 100) || // Has significant FPS data
      (activity.antDisconnects.points?.length ?? 0) > 0 ||
      (activity.bleDisconnects.points?.length ?? 0) > 0 ||
      (activity.networkDisconnectsUdp.points?.length ?? 0) > 0 ||
      (activity.networkDisconnectsTcp.points?.length ?? 0) > 0 ||
      (activity.networkErrorsUdp.points?.length ?? 0) > 0 ||
      (activity.networkTimeoutsUdp.points?.length ?? 0) > 0;

    if (!hasMeaningfulData) {
      delete activity.xaxis;
    }
  });

  return { version: VERSION, id, session, system, activities };
}

// Async implementation with progress support
async function parseLogAsync(
  log: string,
  id: string,
  options: ParseLogOptions,
): Promise<Report> {
  // Initialize progress manager
  const progressManager: ProgressManager = new ProgressManager(
    options?.progress?.config,
    options?.progress?.callbacks,
  );

  await progressManager.reportStart("Initializing log parsing");

  try {
    // Stage 1: Preprocessing
    await progressManager.reportProgress(
      ProgressStage.PREPROCESSING,
      "Normalizing and processing log entries",
    );

    const logEntries: string[] = epochify(normalize(log));
    const mappedEntries: Map<EntryType, string[]> = mapEntries(logEntries);
    const bleLines: string[] = mappedEntries.get(EntryType.BLE) as string[];

    // Stage 2: Parse system and session
    await progressManager.reportProgress(
      ProgressStage.PARSING,
      "Parsing system information and session data",
      1,
      "system_session",
    );

    const system: System = parseSystem(
      mappedEntries.get(EntryType.OTHER) as string[],
    );
    const session: Session = parseSession(logEntries);

    // Stage 3: Parse device information
    await progressManager.reportProgress(
      ProgressStage.PARSING,
      "Parsing device information",
      2,
      "devices",
    );

    session.antDevices = parseAntDevices(mappedEntries);
    session.bleDevicesNative = parseBleDevices(
      bleLines,
      Expressions.bleDeviceSelectedNative,
      PairingType.BLE_NATIVE,
    );
    session.bleDevicesCompanion = parseBleDevices(
      bleLines,
      Expressions.bleDeviceSelectedCompanionApp,
      PairingType.BLE_COMAPNION,
    );
    session.bleDevicesLan = parseBleDevices(
      bleLines,
      Expressions.bleDeviceSelectedLan,
      PairingType.BLE_LAN,
    );

    // Parse ZP-over-IP devices
    const zpLines: string[] = mappedEntries.get(
      EntryType.ZP_OVER_IP,
    ) as string[];
    if (zpLines && zpLines.length > 0) {
      const zpDeviceResult: ZpDeviceParsingResult =
        ZpDeviceParser.parseZpDevices(zpLines);
      session.zpDevices = zpDeviceResult.devices;
    } else {
      session.zpDevices = [];
    }

    // Stage 4: Parse activities
    await progressManager.reportProgress(
      ProgressStage.PARSING,
      "Parsing activities",
      3,
      "activities",
    );

    const activities: Activity[] = parseActivities(
      logEntries,
      session.endTimestampMilliseconds,
    );
    progressManager.initialize(activities.length);

    // Stage 5: Process each activity with progress updates
    await progressManager.reportProgress(
      ProgressStage.ANALYSIS,
      "Analyzing activity data",
      4,
      "activity_analysis",
    );

    for (let i: number = 0; i < activities.length; i++) {
      const activity: Activity = activities[i];

      await progressManager.reportProgress(
        ProgressStage.ANALYSIS,
        `Processing activity ${i + 1} of ${activities.length}`,
        i,
        `activity_${i + 1}`,
      );

      const logSlice: string[] = logEntries.slice(
        activity.logStartLineIndex,
        activity.logEndLineIndex,
      );
      const mappedEntries: Map<EntryType, string[]> = mapEntries(logSlice);
      const bleLines: string[] = mappedEntries.get(EntryType.BLE) as string[];
      const ftmsLines: string[] = mappedEntries.get(EntryType.FTMS) as string[];
      const antLines: string[] = mappedEntries.get(EntryType.ANT) as string[];
      const netLines: string[] = mappedEntries.get(
        EntryType.NETWORK,
      ) as string[];
      const zpLines: string[] = mappedEntries.get(
        EntryType.ZP_OVER_IP,
      ) as string[];

      // Create xaxis for internal timestamp matching (needed for ANT device pairing)
      // timeAxis now returns DataSeries with either points or compressed format
      activity.xaxis = timeAxis(
        activity.startTimestampMilliseconds,
        activity.endTimestampMilliseconds,
        0,
        MILLISECONDS_IN_A_SECOND,
      );

      activity.fps = parseFps(mappedEntries.get(EntryType.FPS) as string[]);
      activity.antDisconnects = parseAntDisconnects(antLines);
      activity.antFetTransferFails = parseAntFetTransferFails(antLines);

      if (session.antDevices !== undefined) {
        const uniqueChannelIds: number[] = [
          ...new Set(
            session.antDevices.map((item: DevicePairing) => item.channelId),
          ),
        ] as number[];

        const axisTimestamps: number[] = [
          ...new Set(getTimestampsFromDataSeries(activity.xaxis)),
        ].map((timestamp: number) => Math.round(timestamp / 1000));

        uniqueChannelIds.forEach((channelId: number) => {
          let devices: DevicePairing[] = session.antDevices.filter(
            (device: DevicePairing) => {
              return (
                (device.channelId as number) === channelId &&
                axisTimestamps.includes(Math.round(device.timestamp / 1000))
              );
            },
          );

          if (devices.length === 0) {
            devices = session.antDevices;
          }

          const title: string[] = [];
          devices
            .filter((device: DevicePairing) => {
              return (device.channelId as number) === channelId;
            })
            .forEach((device: DevicePairing) => {
              const label: string = `${device.profile} - ${device.model}`;
              if (!title.includes(label)) {
                title.push(label);
              }
            });

          const seriesName: string = `Channel ${channelId} - ${title.join(", then ")}`;
          activity.antRxFailures.push(
            parseRxFails(
              mappedEntries.get(EntryType.ANT) as string[],
              channelId,
              seriesName,
              dataSeriesToPoints(activity.xaxis),
            ),
          );
        });
      }

      activity.bleDisconnects = parseBleDisconnects(bleLines);
      activity.bleFtmsResends = parseBleFtmsResends(ftmsLines);
      activity.bleFtmsTrainerResets = parseBleFtmsTrainerResets(ftmsLines);

      const network: Network = parseNetwork(netLines);

      activity.networkDisconnectsTcp = network.disconnectsTcp;
      activity.networkConnectionAttemptsUdp = network.connectionAttemptsUdp;
      activity.networkTimeoutsTcp = network.timeoutsTcp;
      activity.networkTimeoutsUdp = network.timeoutsUdp;
      activity.networkErrorsTcp = network.errorsTcp;
      activity.networkErrorsUdp = network.errorsUdp;
      activity.networkDisconnectsUdp = network.disconnectsUdp;
      activity.networkMetricsUdp = network.metricsUdp;

      activity.worldClockOffsets = parseWorldClockOffsets(netLines);
      activity.latencyTestFailures = parseLatencyThresholdTests(netLines);
      activity.companionAppConnectionAttempts =
        parseCompanionAppConnectionAttempts(netLines);

      // Parse ZP-over-IP errors for this activity
      if (zpLines && zpLines.length > 0) {
        const zpErrorResult: ZpErrorParsingResult =
          ZpErrorParser.parseZpErrors(zpLines);
        activity.zpErrors = zpErrorResult.timeSeries;
      }

      progressManager.incrementProgress();
    }

    // Remove xaxis from activities with no meaningful data to reduce file size
    // Only keep xaxis when there's actual diagnostic data to display
    activities.forEach((activity) => {
      const hasMeaningfulData: boolean =
        (activity.fps?.points && activity.fps.points.length > 100) ||
        (activity.antDisconnects.points?.length ?? 0) > 0 ||
        (activity.bleDisconnects.points?.length ?? 0) > 0 ||
        (activity.networkDisconnectsUdp.points?.length ?? 0) > 0 ||
        (activity.networkDisconnectsTcp.points?.length ?? 0) > 0 ||
        (activity.networkErrorsUdp.points?.length ?? 0) > 0 ||
        (activity.networkTimeoutsUdp.points?.length ?? 0) > 0;

      if (!hasMeaningfulData) {
        delete activity.xaxis;
      }
    });

    // Stage 6: Finalization
    await progressManager.reportProgress(
      ProgressStage.VALIDATION,
      "Finalizing report generation",
      activities.length,
      "finalization",
    );

    // eslint-disable-next-line @typescript-eslint/typedef
    const report = { version: VERSION, id, session, system, activities };

    await progressManager.reportComplete("Log parsing completed successfully");

    return report;
  } catch (error) {
    await progressManager.reportError(
      `Parsing failed: ${error instanceof Error ? error.message : "Unknown error"}`,
      error instanceof Error ? error : undefined,
    );
    throw error;
  }
}

export { parseLog };
