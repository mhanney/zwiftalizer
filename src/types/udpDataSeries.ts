interface UdpDataSeries {
  columns: string[];
  points: [number, number, number, number, number][];
  minStc: number | undefined;
  maxStc: number | undefined;
  avgStc: number;
  minCts: number | undefined;
  maxCts: number | undefined;
  avgCts: number;
}

export { UdpDataSeries };
