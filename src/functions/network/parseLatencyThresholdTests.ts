import { Expressions } from "../extractor/expressions";
import { NetworkLatencyTest } from "../../types/networkLatencyTest";

function parseLatencyThresholdTests(input: string[]): {
  columns: string[];
  points: [number, number, number, number, number][];
} {
  const dataSeries: {
    columns: string[];
    points: [number, number, number, number, number][];
  } = {
    columns: ["time", "min", "avg", "max", "n"],
    points: [],
  };

  let i: number = 0;
  const j: number = input.length;

  while (i < j) {
    const matches: RegExpMatchArray | null =
      Expressions.latencyThresholdTest.expression.exec(input[i]);
    if (matches !== null) {
      const timestamp: number = parseInt(matches[1], 10);
      const jsonString: string = matches[2];
      const nearestMinute: number = Math.round(timestamp / 60) * 60;
      const jsonStringClean: string = jsonString
        .toLowerCase()
        .replace(/\s/g, "")
        .replace(/\[/g, "{")
        .replace(/\]/g, "}")
        // eslint-disable-next-line quotes
        .replace(/([a-z]+):/g, '"$1":');
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const metric: NetworkLatencyTest = JSON.parse(jsonStringClean);

      dataSeries.points.push([
        nearestMinute,
        metric.min,
        metric.avg,
        metric.max,
        metric.n,
      ]);
    }
    i = i + 1;
  }

  return dataSeries;
}

export { parseLatencyThresholdTests };
