import { PairingType } from "./pairingType";

interface DevicePairing {
  pairingType: PairingType;
  timestamp: number;
  channelId: number;
  deviceId: number;
  model: string;
  profile: string;
  zpMetadata?: {
    protocolVersion?: string;
    systemVersion?: string;
    hardwareVersion?: string;
    stateChanges?: Array<{
      timestamp: number;
      state: string;
      details?: string;
    }>;
  };
}

export { DevicePairing };
