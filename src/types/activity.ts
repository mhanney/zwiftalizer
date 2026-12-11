import { DataSeries } from "./dataSeries";
import { Fps } from "./fps";
import { GroupEvent } from "./groupEvent";
import { RxFails } from "./rxFails";
import { UdpDataSeries } from "./udpDataSeries";
import { BleDisconnectSeries } from "./bleDisconnect";

interface Activity {
  logStartLineIndex: number;
  logEndLineIndex: number;
  worldId: number;
  world: string;
  route: string | undefined;
  startTime: string | undefined;
  startTimestampMilliseconds: number;
  endTimestampMilliseconds: number;
  endTime: string | undefined;
  durationSeconds: number;
  durationFormatted: string | undefined;
  humanizedDuration: string | undefined;
  fps: Fps | undefined;
  antDisconnects: DataSeries;
  antRxFailures: RxFails[];
  bleDisconnects: BleDisconnectSeries;
  bleFtmsResends: DataSeries;
  bleFtmsTrainerResets: DataSeries;
  networkTimeoutsUdp: DataSeries;
  networkErrorsUdp: DataSeries;
  networkDisconnectsUdp: DataSeries;
  networkConnectionAttemptsUdp: DataSeries;
  networkTimeoutsTcp: DataSeries;
  networkDisconnectsTcp: DataSeries;
  networkErrorsTcp: DataSeries;
  networkMetricsUdp: UdpDataSeries;
  worldClockOffsets: DataSeries;
  latencyTestFailures: {
    columns: string[];
    points: [number, number, number, number, number][];
  };
  xaxis?: DataSeries; // Optional: only included when activity has meaningful data
  antFetTransferFails: DataSeries;
  zpErrors?: DataSeries; // Optional property for ZP-over-IP error time-series
  groupEventDetails?: GroupEvent; // Optional property for group event details
  companionAppConnectionAttempts?: DataSeries; // Optional property
}

export { Activity };
