import { EntryType } from "../../types/entryType";
import { Hash } from "../../types/hash";
import { MAX_ANT_CHANNELS, UNKNOWN } from "../../constants";
import { CHANNEL_ID, DEVICE_ID, Expressions } from "../extractor/expressions";
import getMatchAllGroups from "../extractor/getMatchAllGroups";
import { DevicePairing } from "../../types/devicePairing";
import { PairingType } from "../../types/pairingType";

function parseAntDevices(
  mappedEntries: Map<EntryType, string[]>,
): DevicePairing[] {
  const antLines: string[] = mappedEntries.get(EntryType.ANT) as string[];
  //const devicePairings: DevicePairing[] = [];

  const devicePairingsHash: Hash<DevicePairing[]> = {};
  const devicePairingsDistinct: DevicePairing[] = [];

  let channel: number = 1;

  const antDevicePairings: string[] = mappedEntries.get(
    EntryType.ANT_DEVICE_PAIRINGS,
  ) as string[];

  while (channel <= MAX_ANT_CHANNELS) {
    const matches: string[][] = getMatchAllGroups(
      antDevicePairings,
      Expressions.antDevice,
      true,
      true,
      CHANNEL_ID,
      `${channel}`,
    );

    if (matches !== undefined) {
      matches.forEach((match: string[]) => {
        const timestamp: number = parseInt(match[0] as string, 10);
        const deviceId: number = parseInt(match[1] as string, 10);
        const antDevice: DevicePairing = {
          pairingType: PairingType.ANT,
          timestamp,
          channelId: channel,
          deviceId,
          model: UNKNOWN,
          profile: UNKNOWN,
        };

        const hashKey: string = `${channel}`;

        // Get existing device pairings for channel.

        if (Object.keys(devicePairingsHash).includes(hashKey)) {
          const existingDevicesForChannel: DevicePairing | undefined =
            devicePairingsHash[hashKey].find((device: DevicePairing) => {
              return device.deviceId === deviceId;
            });
          // If existing device pairings for channel not contains device with deviceId, then push
          // antDevice on to array of pairings.
          if (existingDevicesForChannel === undefined) {
            devicePairingsHash[hashKey].push(antDevice);
          }
        } else {
          // 1st device for channel
          devicePairingsHash[hashKey] = [antDevice];
        }
      });
    }

    channel = channel + 1;
  }

  // @todo, foreach hashKey (channel), associate device details

  // convert hash to array
  // this should produce the distinct list of devices paired, in order of
  Object.keys(devicePairingsHash).forEach((key) => {
    devicePairingsDistinct.push(...devicePairingsHash[key]);
  });

  devicePairingsDistinct.forEach((device: DevicePairing) => {
    const deviceDetails: string[][] = getMatchAllGroups(
      antLines,
      Expressions.antDeviceSelected,
      true,
      false,
      DEVICE_ID,
      `${device.deviceId}`,
    );

    deviceDetails.forEach((detail: string[]) => {
      if (detail.length >= 1) {
        device.profile = detail[0];
        device.model = detail[1];
      }
    });
  });

  // return sorted by channel, then timestamp
  return devicePairingsDistinct
    .sort((a: DevicePairing, b: DevicePairing) =>
      a.channelId < b.channelId ? -1 : a.channelId > b.channelId ? 1 : 0,
    )
    .sort((a: DevicePairing, b: DevicePairing) =>
      a.timestamp < b.timestamp ? -1 : a.timestamp > b.timestamp ? 1 : 0,
    );
}

export { parseAntDevices };
