import { parseZpDevices } from "./parseZpDevices";
import { DevicePairing } from "../../types/devicePairing";
import { PairingType } from "../../types/pairingType";

// Lines in the format Zwift writes for a trainer paired using Zwift Protocol
// over the network. Device names and IDs are invented.
const POWER: string =
  "[1000] Power: KICKR CORE 1A2B (0x1A2B3C4D) [ZP_OVER_IP]";
const CADENCE: string =
  "[1000] Cadence: KICKR CORE 1A2B (0x1A2B3C4D) [ZP_OVER_IP]";
const TRAINER: string =
  "[1000] Controllable Trainer: KICKR CORE 1A2B (0x1A2B3C4D) [ZP_OVER_IP]";

describe("parseZpDevices", () => {
  it("lists each profile the trainer is paired as, sorted by profile", () => {
    const devices: DevicePairing[] = parseZpDevices([POWER, CADENCE, TRAINER]);
    expect(devices.map((d) => [d.profile, d.model])).toEqual([
      ["Cadence", "KICKR CORE 1A2B"],
      ["Controllable Trainer", "KICKR CORE 1A2B"],
      ["Power", "KICKR CORE 1A2B"],
    ]);
  });

  it("marks the pairing type and reads the device ID from hex", () => {
    const [device] = parseZpDevices([POWER]);
    expect(device.pairingType).toBe(PairingType.ZP_OVER_IP);
    expect(device.deviceId).toBe(0x1a2b3c4d);
    expect(device.channelId).toBe(0);
    expect(device.timestamp).toBe(1000);
  });

  it("leaves out devices the rider did not pair", () => {
    expect(
      parseZpDevices([
        "[1000] Non-Selected: KICKR CORE 1A2B (0x1A2B3C4D) [ZP_OVER_IP]",
        POWER,
      ]).map((d) => d.profile),
    ).toEqual(["Power"]);
  });

  it("keeps one entry per profile and device, with the latest pairing time", () => {
    const devices: DevicePairing[] = parseZpDevices([
      POWER,
      "[5000] Power: KICKR CORE 1A2B (0x1A2B3C4D) [ZP_OVER_IP]",
      "[3000] Power: KICKR CORE 1A2B (0x1A2B3C4D) [ZP_OVER_IP]",
    ]);
    expect(devices).toHaveLength(1);
    expect(devices[0].timestamp).toBe(5000);
  });

  it("ignores devices paired another way", () => {
    expect(
      parseZpDevices([
        "[1000] Power: KICKR CORE 1A2B (0x1A2B3C4D) [BLE]",
        "[1000] ZP Input: Zwift Ride 1A2B (0x1A2B3C4D) [BLE]",
        "[1000] Heart Rate: HRM (0x1A2B3C4D) [ANT]",
      ]),
    ).toEqual([]);
  });

  it("returns nothing for no lines or unrelated lines", () => {
    expect(parseZpDevices([])).toEqual([]);
    expect(parseZpDevices(["[1000] something else", "not a log line"])).toEqual(
      [],
    );
  });
});
