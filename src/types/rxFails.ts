import { DataSeries } from "./dataSeries";

interface RxFails extends DataSeries {
  samples: number;
  label: string;
  failureRate: number | undefined;
}

export { RxFails };
