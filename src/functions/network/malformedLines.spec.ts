import { parseNetworkUdpMetrics } from "./parseNetworkUdpMetrics";
import { parseLatencyThresholdTests } from "./parseLatencyThresholdTests";
import { parseLog } from "../main/parseLog";
import { Report } from "../../types/report";

// Synthetic lines in the shape the expressions expect. A log can end mid-line
// if Zwift crashes or is killed while writing.
describe("truncated or malformed network lines", () => {
  it("parseNetworkUdpMetrics skips a malformed line and keeps the good ones", () => {
    const lines: string[] = [
      "[60000] NETCLIENT:[INFO] UDP metrics {StC Rx: 10, Rx Error: 1, CtS Tx: 5, Tx Error: 2}",
      "[120000] NETCLIENT:[INFO] UDP metrics {StC Rx: 10, Rx Error: }",
      "[180000] NETCLIENT:[INFO] UDP metrics {StC Rx: 20, Rx Error: 0, CtS Tx: 7, Tx Error: 0}",
    ];
    expect(parseNetworkUdpMetrics(lines).points).toEqual([
      [60000, 10, 1, 5, 2],
      [180000, 20, 0, 7, 0],
    ]);
  });

  it("parseLatencyThresholdTests skips a malformed line and keeps the good ones", () => {
    const lines: string[] = [
      "[60000] NETCLIENT:[INFO] Failed one leg latency threshold test. [min: 10, avg: 20, max: 30, n: 4]",
      "[120000] NETCLIENT:[INFO] Failed one leg latency threshold test. [min: 10, avg: ]",
    ];
    expect(parseLatencyThresholdTests(lines).points).toEqual([
      [60000, 10, 20, 30, 4],
    ]);
  });

  it("parseLog does not throw on a log with a malformed UDP metrics line", () => {
    const log: string = [
      "[10:00:00] Log Time: 10:00:00 2024-01-15",
      "[10:00:03] GAME_LoadLevel() worldID = 1",
      "[10:00:04] NETCLIENT:[INFO] UDP metrics {StC Rx: 10, Rx Error: 0, CtS Tx: 5, Tx Error: 0}",
      "[10:00:05] NETCLIENT:[INFO] UDP metrics {StC Rx: 10, Rx Error: }",
    ].join("\n");
    const report: Report = parseLog(log, "x");
    expect(report.activities[0].networkMetricsUdp.points).toHaveLength(1);
  });
});

describe("network metric timestamps", () => {
  it("parseNetworkUdpMetrics keeps the log line's own timestamp", () => {
    const lines: string[] = [
      "[1705312844000] NETCLIENT:[INFO] UDP metrics {StC Rx: 10, Rx Error: 1, CtS Tx: 5, Tx Error: 2}",
    ];
    expect(parseNetworkUdpMetrics(lines).points[0][0]).toBe(1705312844000);
  });

  it("parseLatencyThresholdTests keeps the log line's own timestamp", () => {
    const lines: string[] = [
      "[1705312844000] NETCLIENT:[INFO] Failed one leg latency threshold test. [min: 10, avg: 20, max: 30, n: 4]",
    ];
    expect(parseLatencyThresholdTests(lines).points[0][0]).toBe(1705312844000);
  });
});
