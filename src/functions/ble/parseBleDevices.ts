import { DevicePairing } from "../../types/devicePairing";
import { PairingType } from "../../types/pairingType";
import { Extractor } from "../extractor/expressions";
import getMatchAllGroups from "../extractor/getMatchAllGroups";

function parseBleDevices(
  entries: string[],
  extractor: Extractor,
  pairingType: PairingType,
): DevicePairing[] {
  // keyed by profile-model; a Map keeps first-seen order for any key
  const devicesByKey: Map<string, DevicePairing> = new Map();
  const deviceDetails: string[][] = getMatchAllGroups(
    entries,
    extractor,
    true,
    true,
  );

  deviceDetails.forEach((detail: string[]) => {
    if (detail.length >= 2) {
      const profile: string = detail[1];
      const model: string = detail[2];
      devicesByKey.set(`${profile}-${model}`, {
        pairingType,
        channelId: 0,
        deviceId: 0,
        timestamp: parseInt(detail[0], 10),
        profile: detail[1],
        model: detail[2],
      });
    }
  });

  const devicesUnique: DevicePairing[] = [...devicesByKey.values()];

  return devicesUnique.sort((a: DevicePairing, b: DevicePairing) =>
    a.profile < b.profile ? -1 : a.profile > b.profile ? 1 : 0,
  );
}

export { parseBleDevices };
