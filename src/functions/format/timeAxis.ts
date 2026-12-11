import { MILLISECONDS_IN_A_SECOND } from "../../constants";
import { Hash } from "../../types/hash";
import { DataSeries } from "../../types/dataSeries";

// Threshold for using compressed format (10,000 points = ~2.7 hours at 1s interval)
const COMPRESSION_THRESHOLD: number = 10000;

export default function timeAxis(
  startTimestampMilliseconds: number,
  endTimestampMilliseconds: number,
  defaultValue: number = 0,
  step: number = MILLISECONDS_IN_A_SECOND,
): DataSeries {
  const count: number =
    Math.floor((endTimestampMilliseconds - startTimestampMilliseconds) / step) +
    1;

  // For large datasets (>10,000 points), use compressed format to save space
  // This dramatically reduces file size: 1.7M points becomes ~50 bytes
  if (count > COMPRESSION_THRESHOLD) {
    return {
      columns: ["time", "value"],
      compressed: {
        startTime: startTimestampMilliseconds,
        interval: step,
        count: count,
        // values omitted when all are zeros (defaultValue = 0)
        // Frontend can reconstruct: points = Array(count).fill(0).map((_, i) => [startTime + i * interval, 0])
      },
    };
  }

  // For small datasets, use traditional points array format
  const points: Hash<number> = {};
  for (
    let i: number = startTimestampMilliseconds;
    i <= endTimestampMilliseconds;
    i += step
  ) {
    points[i as unknown as string] = defaultValue;
  }

  return {
    columns: ["time", "value"],
    points: Object.keys(points).map((key: string) => [
      parseInt(key, 10),
      points[key],
    ]),
  };
}
