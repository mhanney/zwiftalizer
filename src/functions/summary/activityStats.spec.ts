import { correlateFpsWithUdp, fpsByRoute } from "./activityStats";
import { Activity } from "../../types/activity";
import { parseLog } from "../main/parseLog";
import { summarizeReport } from "./summarizeReport";

const START: number = 1_700_000_000_000;
const MINUTE: number = 60_000;

type Minimal = Pick<
  Activity,
  "startTimestampMilliseconds" | "fps" | "networkMetricsUdp" | "routes"
>;

/**
 * An activity with one UDP metrics sample a minute and an FPS sample every
 * 10 seconds (at 5, 15, ... 55 seconds past each minute). fpsAt and stcAt give the value for each minute of the ride.
 */
function activity(
  minutes: number,
  fpsAt: (minute: number) => number,
  stcAt: (minute: number) => number,
): Minimal {
  const fpsPoints: [number, number][] = [];
  const udpPoints: [number, number, number, number, number][] = [];
  for (let m: number = 0; m < minutes; m++) {
    for (let s: number = 5; s < 60; s += 10) {
      fpsPoints.push([START + m * MINUTE + s * 1000, fpsAt(m)]);
    }
    udpPoints.push([START + (m + 1) * MINUTE, stcAt(m), 0, 60, 0]);
  }
  return {
    startTimestampMilliseconds: START,
    routes: [],
    fps: {
      columns: ["time", "fps"],
      points: fpsPoints,
      min: undefined,
      max: undefined,
      avg: NaN,
      pc1: NaN,
      stdev: NaN,
      samples: fpsPoints.length,
    },
    networkMetricsUdp: {
      columns: ["time", "stc", "rxerror", "cts", "txerror"],
      points: udpPoints,
      minStc: undefined,
      maxStc: undefined,
      avgStc: NaN,
      minCts: undefined,
      maxCts: undefined,
      avgCts: NaN,
    },
  };
}

describe("correlateFpsWithUdp", () => {
  it("is strongly negative when fps falls as server-to-client packets rise", () => {
    // packets climb through the ride and fps falls with them
    const result = correlateFpsWithUdp(
      activity(
        20,
        (m) => 60 - m,
        (m) => 500 + m * 100,
      ),
    );
    expect(result?.coefficient).toBe(-1);
    expect(result?.samples).toBe(20);
  });

  it("is positive when fps rises with packets", () => {
    const result = correlateFpsWithUdp(
      activity(
        20,
        (m) => 40 + m,
        (m) => 500 + m * 100,
      ),
    );
    expect(result?.coefficient).toBe(1);
  });

  it("is near zero when fps does not follow packets", () => {
    const result = correlateFpsWithUdp(
      activity(
        20,
        (m) => (m % 2 === 0 ? 58 : 60),
        (m) => (m % 4 < 2 ? 500 : 1500),
      ),
    );
    expect(Math.abs(result?.coefficient ?? 1)).toBeLessThan(0.2);
  });

  it("reports average fps in the busiest and quietest thirds of minutes", () => {
    // 10 quiet minutes at 60 fps, then 10 busy minutes at 40 fps
    const result = correlateFpsWithUdp(
      activity(
        20,
        (m) => (m < 10 ? 60 : 40),
        (m) => (m < 10 ? 400 + m : 2000 + m),
      ),
    );
    expect(result?.fpsWhenBusiest).toBe(40);
    expect(result?.fpsWhenQuietest).toBe(60);
  });

  it("uses the first 30 minutes when they meet the check", () => {
    // perfectly inverse for 30 minutes, then perfectly aligned for 60 more
    const result = correlateFpsWithUdp(
      activity(
        90,
        (m) => (m < 30 ? 60 - m : m),
        (m) => 500 + m * 100,
      ),
    );
    expect(result?.window).toBe("first 30 min");
    expect(result?.samples).toBe(30);
    expect(result?.coefficient).toBe(-1);
  });

  it("uses the whole ride when only that meets the check", () => {
    // nothing to see for 30 minutes, then fps falls as packets rise
    const result = correlateFpsWithUdp(
      activity(
        90,
        (m) => (m < 30 ? (m % 2 === 0 ? 59 : 60) : 90 - m),
        (m) => (m < 30 ? (m % 4 < 2 ? 500 : 510) : 500 + m * 100),
      ),
    );
    expect(result?.window).toBe("whole ride");
    expect(result?.samples).toBe(90);
    expect(result?.coefficient).toBeLessThanOrEqual(-0.35);
  });

  it("reports the first 30 minutes when neither meets the check", () => {
    const result = correlateFpsWithUdp(
      activity(
        90,
        (m) => 40 + m,
        (m) => 500 + m * 100,
      ),
    );
    expect(result?.window).toBe("first 30 min");
    expect(result?.coefficient).toBe(1);
  });

  it("uses the whole ride when the first 30 minutes have too few samples", () => {
    // fps logging starts 15 minutes in
    const ride: Minimal = activity(
      60,
      (m) => 40 + m,
      (m) => 500 + m * 100,
    );
    const fpsPoints: [number, number][] = ride.fps?.points ?? [];
    fpsPoints.splice(
      0,
      fpsPoints.findIndex(([time]) => time > START + 15 * MINUTE),
    );
    const result = correlateFpsWithUdp(ride);
    expect(result?.window).toBe("whole ride");
    expect(result?.samples).toBe(45);
  });

  it("gives no answer with fewer than 20 samples", () => {
    expect(
      correlateFpsWithUdp(
        activity(
          19,
          (m) => 60 - m,
          (m) => 500 + m,
        ),
      ),
    ).toBeUndefined();
  });

  it("gives no answer when fps or packets never change", () => {
    expect(
      correlateFpsWithUdp(
        activity(
          20,
          () => 60,
          (m) => 500 + m,
        ),
      ),
    ).toBeUndefined();
    expect(
      correlateFpsWithUdp(
        activity(
          20,
          (m) => 60 - m,
          () => 500,
        ),
      ),
    ).toBeUndefined();
  });
});

describe("fpsByRoute", () => {
  it("gives fps for each route, longest first, combining repeat visits", () => {
    const ride: Minimal = activity(
      30,
      (m) => (m >= 10 && m < 20 ? 40 : 60),
      () => 500,
    );
    ride.routes = [
      {
        name: "Flat Route",
        startTimestampMilliseconds: START,
        durationSeconds: 600,
      },
      {
        name: "Busy Route",
        startTimestampMilliseconds: START + 10 * MINUTE,
        durationSeconds: 600,
      },
      {
        name: "Flat Route",
        startTimestampMilliseconds: START + 20 * MINUTE,
        durationSeconds: 600,
      },
    ];
    expect(fpsByRoute(ride)).toEqual([
      {
        name: "Flat Route",
        seconds: 1200,
        fpsAvg: 60,
        fpsPc1: 60,
        samples: 120,
      },
      { name: "Busy Route", seconds: 600, fpsAvg: 40, fpsPc1: 40, samples: 60 },
    ]);
  });

  it("leaves fps undefined for a route with no fps samples", () => {
    const ride: Minimal = activity(
      1,
      () => 60,
      () => 500,
    );
    ride.routes = [
      {
        name: "Later Route",
        startTimestampMilliseconds: START + 10 * MINUTE,
        durationSeconds: 60,
      },
    ];
    expect(fpsByRoute(ride)).toEqual([
      {
        name: "Later Route",
        seconds: 60,
        fpsAvg: undefined,
        fpsPc1: undefined,
        samples: 0,
      },
    ]);
  });
});

describe("summary lines", () => {
  function log(): string {
    const lines: string[] = [
      "[10:00:00] Log Time: 10:00:00 2024-01-15",
      "[10:00:00] GAME_LoadLevel()  worldID = 1",
      "[10:00:01] INFO LEVEL: [Route] Setting Route:   Flat Route",
    ];
    for (let m: number = 0; m < 20; m++) {
      const mm: string = String(m).padStart(2, "0");
      if (m === 10) {
        lines.push(
          `[10:${mm}:00] INFO LEVEL: [Route] Setting Route:   Busy Route`,
        );
      }
      // fps falls and packets rise in the second half
      lines.push(`[10:${mm}:30] FPS ${m < 10 ? 60 : 40 - (m - 10)}, 1, 2, 3`);
      lines.push(
        `[10:${mm}:59] NETCLIENT:[INFO] UDP metrics {StC Rx: ${m < 10 ? 400 + m : 2000 + m * 10}, Rx error: 0, CtS Tx: 60, Tx error: 0}`,
      );
    }
    lines.push("[10:20:00] x");
    return lines.join("\n");
  }

  const summary: string = summarizeReport(
    parseLog(log(), "x"),
    "https://example.com/d",
  );

  it("includes fps for each route", () => {
    expect(summary).toContain(
      "- routes ridden: Busy Route 10 min (fps avg 36, 1% low 31); Flat Route 10 min (fps avg 60, 1% low 60)",
    );
  });

  it("includes the fps vs udp_stc correlation", () => {
    expect(summary).toMatch(
      /- fps vs udp_stc correlation \(first 30 min\): -0\.9\d, from 20 one-minute samples; fps averaged 3\d in the busiest third of minutes and 60 in the quietest third/,
    );
  });

  it("says when there is too little data to correlate", () => {
    const short: string = summarizeReport(
      parseLog(
        "[10:00:00] Log Time: 10:00:00 2024-01-15\n[10:00:00] GAME_LoadLevel()  worldID = 1\n[10:00:30] FPS 60, 1, 2, 3\n[10:05:00] x",
        "x",
      ),
      "https://example.com/d",
    );
    expect(short).toContain("- fps vs udp_stc correlation: not enough data");
  });
});
