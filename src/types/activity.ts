import { DataSeries } from "./dataSeries";
import { Fps } from "./fps";
import { GroupEvent } from "./groupEvent";
import { RxFails } from "./rxFails";
import { UdpDataSeries } from "./udpDataSeries";
import { BleDisconnectSeries } from "./bleDisconnect";
import { RouteSegment } from "./routeSegment";

interface Activity {
  logStartLineIndex: number;
  logEndLineIndex: number;
  worldId: number;
  world: string;
  /** The route ridden for the longest; see routes for all of them. */
  route: string | undefined;
  /** Routes ridden, in order. One activity can cover several. */
  routes: RouteSegment[];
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
  groupEventDetails?: GroupEvent; // Optional property for group event details
  companionAppConnectionAttempts?: DataSeries; // Optional property
}

export { Activity };
