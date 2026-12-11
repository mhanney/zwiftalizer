import { DevicePairing } from "../../types/devicePairing";
import { PairingType } from "../../types/pairingType";
import { Expressions } from "../extractor/expressions";
import getMatchAllGroups from "../extractor/getMatchAllGroups";

/**
 * Devices paired using Zwift Protocol over the network, from lines such as
 *
 *   [timestamp] Power: KICKR CORE 1A2B (0x1A2B3C4D) [ZP_OVER_IP]
 *
 * "ZP" is Zwift Protocol, not Zwift Play. The log does not say whether the
 * network connection is Wi-Fi or ethernet. Zwift Play, Click and Ride
 * controllers pair over Bluetooth, are tagged [BLE], and are found by
 * parseBleDevices.
 *
 * Returns one entry per profile and device, sorted by profile.
 */
function parseZpDevices(entries: string[]): DevicePairing[] {
  // keyed by profile-model; a Map keeps first-seen order for any key
  const devicesByKey: Map<string, DevicePairing> = new Map();
  const deviceDetails: string[][] = getMatchAllGroups(
    entries,
    Expressions.zpDeviceAssignment,
    true,
    true,
  );

  deviceDetails.forEach((detail: string[]) => {
    if (detail.length < 4) {
      return;
    }

    const timestamp: number = parseInt(detail[0], 10);
    const profile: string = detail[1].trim();
    const model: string = detail[2].trim();
    const deviceIdHex: string = detail[3];

    // "Non-Selected" lines list devices the rider did not pair
    if (profile.toLowerCase() === "non-selected") {
      return;
    }

    const key: string = `${profile}-${model}`;
    const existing: DevicePairing | undefined = devicesByKey.get(key);

    // keep the latest pairing of each profile and device
    if (!existing || timestamp > existing.timestamp) {
      devicesByKey.set(key, {
        pairingType: PairingType.ZP_OVER_IP,
        timestamp,
        channelId: 0,
        // e.g. 0x1A2B3C4D
        deviceId: deviceIdHex.startsWith("0x") ? parseInt(deviceIdHex, 16) : 0,
        model,
        profile,
      });
    }
  });

  return [...devicesByKey.values()].sort((a: DevicePairing, b: DevicePairing) =>
    a.profile < b.profile ? -1 : a.profile > b.profile ? 1 : 0,
  );
}

export { parseZpDevices };
