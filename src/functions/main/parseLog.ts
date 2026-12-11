import { MILLISECONDS_IN_A_SECOND, VERSION } from "../../constants";
import {
  parseSession,
  Session,
  EntryType,
  MappedEntries,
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
import { parseZpDevices } from "../zp/parseZpDevices";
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

/**
 * Parses the text of a Zwift Log.txt into a report.
 *
 * @param log the whole log file as text
 * @param id any identifier for the caller's use; copied to report.id
 */
function parseLog(log: string, id: string): Report {
  const logEntries: string[] = epochify(normalize(log));
  const mappedEntries: MappedEntries = mapEntries(logEntries);
  const bleLines: string[] = mappedEntries[EntryType.BLE];

  const system: System = parseSystem(mappedEntries[EntryType.OTHER]);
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

  session.zpDevices = parseZpDevices(mappedEntries[EntryType.ZP_OVER_IP]);

  const activities: Activity[] = parseActivities(
    logEntries,
    session.endTimestampMilliseconds,
  );

  activities.forEach((activity: Activity) => {
    const logSlice: string[] = logEntries.slice(
      activity.logStartLineIndex,
      activity.logEndLineIndex,
    );
    const mappedEntries: MappedEntries = mapEntries(logSlice);
    const bleLines: string[] = mappedEntries[EntryType.BLE];
    const ftmsLines: string[] = mappedEntries[EntryType.FTMS];
    const antLines: string[] = mappedEntries[EntryType.ANT];
    const netLines: string[] = mappedEntries[EntryType.NETWORK];

    // Create xaxis for internal timestamp matching (needed for ANT device pairing)
    // timeAxis now returns DataSeries with either points or compressed format
    activity.xaxis = timeAxis(
      activity.startTimestampMilliseconds,
      activity.endTimestampMilliseconds,
      0,
      MILLISECONDS_IN_A_SECOND,
    );

    activity.fps = parseFps(mappedEntries[EntryType.FPS]);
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
            mappedEntries[EntryType.ANT],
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

export { parseLog };
