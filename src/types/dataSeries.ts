interface CompressedTimeSeries {
  startTime: number;
  interval: number;
  count: number;
  values?: number[]; // Optional: only if values are not all zeros
}

interface DataSeries {
  columns: string[];
  points?: [number, number][]; // Optional: used for small datasets or non-uniform data
  compressed?: CompressedTimeSeries; // Optional: used for large uniform time series
}

export { DataSeries, CompressedTimeSeries };
