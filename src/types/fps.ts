import { DataSeries } from "./dataSeries";

interface Fps extends DataSeries {
  min: number | undefined;
  max: number | undefined;
  avg: number;
  pc1: number;
  stdev: number;
  samples: number;
  vsync: boolean;
}

export { Fps };
