import { parseRxFails } from "./parseRxFails";
import { RxFails } from "../../types/rxFails";

const START: number = 1705312800000;

/** One [timestamp, 0] axis point per second of the activity. */
function axis(seconds: number): [number, number][] {
  return Array.from({ length: seconds }, (_, i: number): [number, number] => [
    START + i * 1000,
    0,
  ]);
}

/** `perSecond` Rx Fail lines for each of the first `seconds` seconds. */
function rxFailLines(
  seconds: number,
  perSecond: number,
  channel: number = 1,
): string[] {
  const lines: string[] = [];
  for (let s: number = 0; s < seconds; s++) {
    for (let k: number = 0; k < perSecond; k++) {
      lines.push(`[${START + s * 1000}] [ANT] Rx Fail on channel ${channel}`);
    }
  }
  return lines;
}

describe("parseRxFails", () => {
  it("reports 100% when every expected 4 Hz message fails", () => {
    const result: RxFails = parseRxFails(rxFailLines(60, 4), 1, "x", axis(60));
    expect(result.failureRate).toBe(100);
  });

  it("counts every failure, not just the seconds that had one", () => {
    // 2 of 4 messages lost every second
    const result: RxFails = parseRxFails(rxFailLines(60, 2), 1, "x", axis(60));
    expect(result.failureRate).toBe(50);
  });

  it("reports one failure per second as 25%", () => {
    const result: RxFails = parseRxFails(rxFailLines(60, 1), 1, "x", axis(60));
    expect(result.failureRate).toBe(25);
  });

  it("ignores failures on other channels", () => {
    const result: RxFails = parseRxFails(
      rxFailLines(60, 4, 2),
      1,
      "x",
      axis(60),
    );
    expect(result.failureRate).toBe(0);
    expect(result.samples).toBe(0);
  });

  it("keeps one point per second holding that second's failure count", () => {
    const result: RxFails = parseRxFails(rxFailLines(3, 4), 1, "x", axis(60));
    expect(result.points).toEqual([
      [START, 4],
      [START + 1000, 4],
      [START + 2000, 4],
    ]);
    expect(result.samples).toBe(3);
  });
});
