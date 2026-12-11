import { DevicePairing } from "../../types/devicePairing";
import { PairingType } from "../../types/pairingType";
import { Expressions } from "../extractor/expressions";
import getMatchAllGroups from "../extractor/getMatchAllGroups";

interface ZpDeviceParsingResult {
  devices: DevicePairing[];
  errors: string[];
}

/**
 * Parses ZP-over-IP device information from log entries
 * Only processes device assignment lines like: [timestamp] Profile: Device Name (DeviceID) [ZP_OVER_IP]
 */
class ZpDeviceParser {
  /**
   * Parses ZP devices from an array of log lines using device assignment expressions
   */
  public static parseZpDevices(logLines: string[]): ZpDeviceParsingResult {
    // keyed by profile-model; a Map keeps first-seen order for any key
    const devicesByKey: Map<string, DevicePairing> = new Map();
    let devicesUnique: DevicePairing[] = [];
    const errors: string[] = [];

    try {
      // Use the same pattern as BLE devices - only parse device assignment lines
      const deviceDetails: string[][] = getMatchAllGroups(
        logLines,
        Expressions.zpDeviceAssignment,
        true,
        true,
      );

      deviceDetails.forEach((detail: string[]) => {
        if (detail.length >= 4) {
          const timestamp: string = detail[0];
          const profile: string = detail[1];
          const model: string = detail[2];
          const deviceIdHex: string = detail[3];

          // Skip Non-Selected devices - these represent devices the user chose not to pair
          if (profile && profile.trim().toLowerCase() === "non-selected") {
            return;
          }

          // Parse device ID from hex format (0xEAEB6885)
          let parsedDeviceId: number = 0;
          if (deviceIdHex && deviceIdHex.startsWith("0x")) {
            parsedDeviceId = parseInt(deviceIdHex, 16);
          }

          // Create unique key combining model and profile for ZP devices to allow multiple profiles per device
          const key: string = `${profile}-${model}`;
          const existing: DevicePairing | undefined = devicesByKey.get(key);
          const parsedTimestamp: number = parseInt(timestamp, 10);

          // Only update if this is a new device or has a later timestamp
          if (!existing || parsedTimestamp > existing.timestamp) {
            devicesByKey.set(key, {
              pairingType: PairingType.ZP_OVER_IP,
              timestamp: parsedTimestamp,
              channelId: 0, // ZP devices don't use traditional channel IDs
              deviceId: parsedDeviceId,
              model: model.trim(),
              profile: profile.trim(),
              zpMetadata: {
                stateChanges: [],
              },
            });
          }
        }
      });

      devicesUnique = [...devicesByKey.values()];
    } catch (error) {
      errors.push(`Error parsing ZP devices: ${error}`);
    }

    return {
      devices: devicesUnique.sort((a: DevicePairing, b: DevicePairing) =>
        a.profile < b.profile ? -1 : a.profile > b.profile ? 1 : 0,
      ),
      errors,
    };
  }

  /**
   * Updates an existing device with additional ZP metadata
   */
  public static updateDeviceMetadata(
    device: DevicePairing,
    protocolVersion?: string,
    systemVersion?: string,
    hardwareVersion?: string,
    stateChange?: {
      timestamp: number;
      state: string;
      details?: string;
    },
  ): DevicePairing {
    const updatedDevice: DevicePairing = { ...device };

    if (!updatedDevice.zpMetadata) {
      updatedDevice.zpMetadata = {
        protocolVersion,
        systemVersion,
        hardwareVersion,
        stateChanges: stateChange ? [stateChange] : [],
      };
    } else {
      // Update metadata
      if (protocolVersion) {
        updatedDevice.zpMetadata.protocolVersion = protocolVersion;
      }
      if (systemVersion) {
        updatedDevice.zpMetadata.systemVersion = systemVersion;
      }
      if (hardwareVersion) {
        updatedDevice.zpMetadata.hardwareVersion = hardwareVersion;
      }

      // Add state change if provided
      if (stateChange) {
        if (!updatedDevice.zpMetadata.stateChanges) {
          updatedDevice.zpMetadata.stateChanges = [];
        }
        updatedDevice.zpMetadata.stateChanges.push(stateChange);
      }
    }

    return updatedDevice;
  }

  /**
   * Merges multiple ZP device arrays, removing duplicates and consolidating information
   */
  public static mergeZpDevices(
    deviceArrays: DevicePairing[][],
  ): DevicePairing[] {
    const deviceMap: Map<string, DevicePairing> = new Map<
      string,
      DevicePairing
    >();

    for (const devices of deviceArrays) {
      for (const device of devices) {
        if (device.pairingType !== PairingType.ZP_OVER_IP) {
          continue; // Skip non-ZP devices
        }

        // Create unique key combining model and profile for ZP devices
        const deviceKey: string = `${device.model}:${device.profile}`;
        const existingDevice: DevicePairing | undefined =
          deviceMap.get(deviceKey);
        if (existingDevice) {
          // Merge the devices, keeping the latest timestamp
          const mergedDevice: DevicePairing =
            device.timestamp > existingDevice.timestamp
              ? device
              : existingDevice;

          // Merge ZP metadata
          if (device.zpMetadata || existingDevice.zpMetadata) {
            mergedDevice.zpMetadata = {
              protocolVersion:
                device.zpMetadata?.protocolVersion ||
                existingDevice.zpMetadata?.protocolVersion,
              systemVersion:
                device.zpMetadata?.systemVersion ||
                existingDevice.zpMetadata?.systemVersion,
              hardwareVersion:
                device.zpMetadata?.hardwareVersion ||
                existingDevice.zpMetadata?.hardwareVersion,
              stateChanges: [
                ...(existingDevice.zpMetadata?.stateChanges || []),
                ...(device.zpMetadata?.stateChanges || []),
              ],
            };
          }

          deviceMap.set(deviceKey, mergedDevice);
        } else {
          deviceMap.set(deviceKey, device);
        }
      }
    }

    return Array.from(deviceMap.values());
  }
}

export { ZpDeviceParser, ZpDeviceParsingResult };
