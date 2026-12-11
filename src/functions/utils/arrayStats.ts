/**
 * Utility functions for calculating statistics on arrays
 * Replaces pondjs TimeSeries statistics functionality
 */

/**
 * Extract values from a specific column in an array of data points
 */
function extractColumnValues(
  points: (number | string)[][],
  columnIndex: number,
): number[] {
  return points
    .map((point) => point[columnIndex])
    .filter(
      (value): value is number =>
        typeof value === "number" && !Number.isNaN(value),
    );
}

/**
 * Calculate minimum value in an array
 */
function min(values: number[]): number | undefined {
  if (values.length === 0) {
    return undefined;
  }
  return Math.min(...values);
}

/**
 * Calculate maximum value in an array
 */
function max(values: number[]): number | undefined {
  if (values.length === 0) {
    return undefined;
  }
  return Math.max(...values);
}

/**
 * Calculate average (mean) value in an array
 */
function avg(values: number[]): number {
  if (values.length === 0) {
    return NaN;
  }
  return values.reduce((sum, value) => sum + value, 0) / values.length;
}

/**
 * Calculate percentile value in an array
 */
function percentile(values: number[], p: number): number {
  if (values.length === 0) {
    return NaN;
  }

  const sorted: number[] = [...values].sort((a, b) => a - b);
  const index: number = (p / 100) * (sorted.length - 1);

  if (Number.isInteger(index)) {
    return sorted[index];
  }

  const lower: number = Math.floor(index);
  const upper: number = Math.ceil(index);
  const weight: number = index - lower;

  return sorted[lower] * (1 - weight) + sorted[upper] * weight;
}

/**
 * Calculate standard deviation of values in an array
 */
function stdev(values: number[]): number {
  if (values.length === 0) {
    return NaN;
  }

  const mean: number = avg(values);
  if (isNaN(mean)) {
    return NaN;
  }

  const squaredDiffs: number[] = values.map((value) =>
    Math.pow(value - mean, 2),
  );
  const variance: number =
    squaredDiffs.reduce((sum, value) => sum + value, 0) / squaredDiffs.length;

  return Math.sqrt(variance);
}

/**
 * Pearson correlation coefficient of two equally long lists, from -1 to 1.
 * NaN if they are empty or either never varies.
 */
function correlation(x: number[], y: number[]): number {
  const meanX: number = avg(x);
  const meanY: number = avg(y);
  let sumXY: number = 0;
  let sumXX: number = 0;
  let sumYY: number = 0;
  for (let i: number = 0; i < x.length; i++) {
    sumXY += (x[i] - meanX) * (y[i] - meanY);
    sumXX += (x[i] - meanX) ** 2;
    sumYY += (y[i] - meanY) ** 2;
  }
  return sumXX === 0 || sumYY === 0 ? NaN : sumXY / Math.sqrt(sumXX * sumYY);
}

/**
 * Calculate statistics for a specific column in a data points array
 */
function calculateColumnStats(
  points: (number | string)[][],
  columnIndex: number,
) {
  const values: number[] = extractColumnValues(points, columnIndex);

  return {
    min: min(values),
    max: max(values),
    avg: avg(values),
    stdev: stdev(values),
    percentile: (p: number) => percentile(values, p),
  };
}

export {
  extractColumnValues,
  min,
  max,
  avg,
  percentile,
  stdev,
  correlation,
  calculateColumnStats,
};
