import { parseBleDisconnects } from "./parseBleDisconnects";
import { BleDisconnectSeries } from "../../types/bleDisconnect";

const MINUTE: number = 60000;

function disconnect(timestamp: number, device: string): string {
  return `[${timestamp}] [BLE] Device: "${device}" has new connection status: disconnected`;
}

function unpair(timestamp: number): string {
  return `[${timestamp}] [BLE] UnpairAllPairedDevices`;
}

describe("parseBleDisconnects", () => {
  it("counts a disconnect with no unpair as an error", () => {
    const result: BleDisconnectSeries = parseBleDisconnects([
      disconnect(MINUTE, "KICKR"),
    ]);
    expect(result.summary).toEqual({
      totalDisconnects: 1,
      errorDisconnects: 1,
      deliberateDisconnects: 0,
    });
  });

  it("counts a disconnect shortly after an unpair as deliberate", () => {
    const result: BleDisconnectSeries = parseBleDisconnects([
      unpair(MINUTE),
      disconnect(MINUTE + 2000, "KICKR"),
    ]);
    expect(result.points[0].isDeliberate).toBe(true);
  });

  it("checks every unpair, not only the last one in the log", () => {
    const result: BleDisconnectSeries = parseBleDisconnects([
      unpair(MINUTE),
      disconnect(MINUTE + 2000, "KICKR"),
      unpair(30 * MINUTE),
      disconnect(30 * MINUTE + 1000, "HRM"),
    ]);
    expect(result.points.map((p) => [p.deviceName, p.isDeliberate])).toEqual([
      ["KICKR", true],
      ["HRM", true],
    ]);
  });

  it("counts a disconnect before an unpair, or long after it, as an error", () => {
    const result: BleDisconnectSeries = parseBleDisconnects([
      disconnect(MINUTE, "KICKR"),
      unpair(2 * MINUTE),
      disconnect(8 * MINUTE, "HRM"),
    ]);
    expect(result.points.map((p) => p.isDeliberate)).toEqual([false, false]);
  });
});
