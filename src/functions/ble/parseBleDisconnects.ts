import { Expressions } from "../extractor/expressions";
import {
  BleDisconnectSeries,
  BleDisconnectEvent,
} from "../../types/bleDisconnect";

function parseBleDisconnects(input: string[]): BleDisconnectSeries {
  const disconnectEvents: BleDisconnectEvent[] = [];
  const unpairTimestamps: number[] = [];
  const unpairWindow: number = 300000; // 5 minutes in milliseconds

  // First pass: find all UnpairAllPairedDevices timestamps
  for (const line of input) {
    const unpairMatch: RegExpMatchArray | null =
      Expressions.bleUnpairAllDevices.expression.exec(line);
    if (unpairMatch !== null) {
      unpairTimestamps.push(parseInt(unpairMatch[1], 10));
    }
  }

  // Second pass: extract disconnect events with device names
  for (const line of input) {
    let deviceName: string | null = null;
    let timestamp: number | null = null;

    // Try to match "Device: "Name" has new connection status: disconnected" pattern (PC/iOS)
    const connectionStatusMatch: RegExpMatchArray | null =
      Expressions.bleDeviceConnectionStatus.expression.exec(line);
    if (connectionStatusMatch !== null) {
      timestamp = parseInt(connectionStatusMatch[1], 10);
      deviceName = connectionStatusMatch[2];
    }

    // Try to match "Sending DEVICE - BLE DISCONNECT ERROR [UUID: xxx] DeviceName" pattern
    if (deviceName === null) {
      const disconnectErrorMatch: RegExpMatchArray | null =
        Expressions.bleDisconnectError.expression.exec(line);
      if (disconnectErrorMatch !== null) {
        timestamp = parseInt(disconnectErrorMatch[1], 10);
        deviceName = disconnectErrorMatch[2]
          ? disconnectErrorMatch[2].trim()
          : null;
      }
    }

    // Fallback: Try original bleDisconnects pattern if still no match (handles older format without device name)
    if (deviceName === null && timestamp === null) {
      const genericDisconnectMatch: RegExpMatchArray | null =
        Expressions.bleDisconnects.expression.exec(line);
      if (genericDisconnectMatch !== null) {
        timestamp = parseInt(genericDisconnectMatch[1], 10);
        deviceName = "Unknown Device";
      }
    }

    // Try to match older "UCS: DISCONNECTED" pattern (no device name available)
    if (deviceName === null) {
      const ucsDisconnectMatch: RegExpMatchArray | null =
        Expressions.bleUcsDisconnected.expression.exec(line);
      if (ucsDisconnectMatch !== null) {
        timestamp = parseInt(ucsDisconnectMatch[1], 10);
        deviceName = "Unknown Device"; // Fallback for older log format
      }
    }

    // If we found a disconnect (with or without device name), add it
    if (deviceName !== null && timestamp !== null) {
      // Deliberate if it falls within the window after any unpair
      const disconnectTimestamp: number = timestamp;
      const isDeliberate: boolean = unpairTimestamps.some(
        (unpairTimestamp: number) =>
          disconnectTimestamp >= unpairTimestamp &&
          disconnectTimestamp <= unpairTimestamp + unpairWindow,
      );

      // Check if we already have this device at this timestamp (avoid duplicates)
      const existingEvent: BleDisconnectEvent | undefined =
        disconnectEvents.find(
          (event: BleDisconnectEvent) =>
            event.timestamp === timestamp && event.deviceName === deviceName,
        );

      if (existingEvent === undefined) {
        disconnectEvents.push({
          timestamp,
          deviceName,
          isDeliberate,
        });
      }
    }
  }

  // Sort events by timestamp
  disconnectEvents.sort(
    (a: BleDisconnectEvent, b: BleDisconnectEvent) => a.timestamp - b.timestamp,
  );

  // Calculate summary statistics
  const errorDisconnects: number = disconnectEvents.filter(
    (event: BleDisconnectEvent) => !event.isDeliberate,
  ).length;
  const deliberateDisconnects: number = disconnectEvents.filter(
    (event: BleDisconnectEvent) => event.isDeliberate,
  ).length;

  return {
    columns: ["timestamp", "deviceName", "isDeliberate"],
    points: disconnectEvents,
    summary: {
      totalDisconnects: disconnectEvents.length,
      errorDisconnects,
      deliberateDisconnects,
    },
  };
}

export { parseBleDisconnects };
