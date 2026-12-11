import { DevicePairing } from "./devicePairing";

interface Session {
  startTimestampMilliseconds: number;
  startDateTime: string | undefined;
  endTimestampMilliseconds: number;
  endDateTime: string | undefined;
  durationInSeconds: number;
  durationFormatted: string | undefined;
  humanizedDuration: string | undefined;
  loadingTime: string | undefined;
  gameVersion: string | undefined;
  launcherVersion: string | undefined;
  playerId: string | undefined;
  emailAddress: string | undefined;
  antDevices: DevicePairing[];
  bleDevicesNative: DevicePairing[];
  bleDevicesCompanion: DevicePairing[];
  bleDevicesLan: DevicePairing[];
  zpDevices?: DevicePairing[];
  isVideoCaptureEnabled?: boolean;
}

export { Session };
