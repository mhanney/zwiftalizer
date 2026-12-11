import { Expressions } from "../extractor/expressions";
import { NetworkLatencyTest } from "../../types/networkLatencyTest";
import { parseLooseJson } from "../utils/parseLooseJson";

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
      // the values are written as [min: 1, avg: 2, ...] rather than {...}
      const metric: NetworkLatencyTest | undefined =
        parseLooseJson<NetworkLatencyTest>(
          jsonString.replace(/\[/g, "{").replace(/\]/g, "}"),
        );

      // skip malformed lines
      if (metric !== undefined) {
        dataSeries.points.push([
          timestamp,
          metric.min,
          metric.avg,
          metric.max,
          metric.n,
        ]);
      }
    }
    i = i + 1;
  }

  return dataSeries;
}

export { parseLatencyThresholdTests };
