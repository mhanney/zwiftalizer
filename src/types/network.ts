import { DataSeries } from "./dataSeries";
import { UdpDataSeries } from "./udpDataSeries";

interface Network {
  timeoutsUdp: DataSeries;
  errorsUdp: DataSeries;
  disconnectsUdp: DataSeries;
  connectionAttemptsUdp: DataSeries;
  timeoutsTcp: DataSeries;
  errorsTcp: DataSeries;
  disconnectsTcp: DataSeries;
  metricsUdp: UdpDataSeries;
}

export { Network };
