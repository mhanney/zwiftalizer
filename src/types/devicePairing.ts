import { PairingType } from "./pairingType";

interface DevicePairing {
  pairingType: PairingType;
  timestamp: number;
  channelId: number;
  deviceId: number;
  model: string;
  profile: string;
}

export { DevicePairing };
