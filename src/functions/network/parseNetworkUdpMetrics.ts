import { NetworkMetricsUdp } from "../../types/networkMetricsUdp";
import { UdpDataSeries } from "../../types/udpDataSeries";
import { Expressions } from "../extractor/expressions";
import { calculateColumnStats } from "../utils/arrayStats";

function parseNetworkUdpMetrics(input: string[]): UdpDataSeries {
  const dataSeries: UdpDataSeries = {
    columns: ["time", "stc", "rxerror", "cts", "txerror"],
    points: [],
    minStc: undefined,
    maxStc: undefined,
    avgStc: NaN,
    minCts: undefined,
    maxCts: undefined,
    avgCts: NaN,
  };

  let i: number = 0;
  const j: number = input.length;

  while (i < j) {
    const matches: RegExpMatchArray | null =
      Expressions.networkMetricsUDP.expression.exec(input[i]);
    if (matches !== null) {
      const timestamp: number = parseInt(matches[1], 10);
      const jsonString: string = matches[2];
      const nearestMinute: number = Math.round(timestamp / 60) * 60;
      const jsonStringClean: string = jsonString
        .toLowerCase()
        .replace(/\s/g, "")
        // eslint-disable-next-line quotes
        .replace(/([a-z]+):/g, '"$1":');
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const metric: NetworkMetricsUdp = JSON.parse(jsonStringClean);

      dataSeries.points.push([
        nearestMinute,
        metric.stcrx,
        metric.rxerror,
        metric.ctstx,
        metric.txerror,
      ]);
    }
    i = i + 1;
  }

  // Calculate statistics for StC (column index 1) and CtS (column index 3)
  const stcStats: ReturnType<typeof calculateColumnStats> =
    calculateColumnStats(dataSeries.points, 1);
  const ctsStats: ReturnType<typeof calculateColumnStats> =
    calculateColumnStats(dataSeries.points, 3);

  dataSeries.minStc = stcStats.min;
  dataSeries.maxStc = stcStats.max;
  dataSeries.avgStc = isNaN(stcStats.avg) ? NaN : Math.round(stcStats.avg);

  dataSeries.minCts = ctsStats.min;
  dataSeries.maxCts = ctsStats.max;
  dataSeries.avgCts = isNaN(ctsStats.avg) ? NaN : Math.round(ctsStats.avg);

  return dataSeries;
}

export { parseNetworkUdpMetrics };
