import { parseFps } from "./parseFps";
import { Fps } from "../../types/fps";

describe("parseFps", () => {
  it("reports frame rate statistics", () => {
    const fps: Fps = parseFps([
      "[1000] FPS 60.2, 1, 2, 3",
      "[2000] FPS 58.9, 1, 2, 3",
      "[3000] FPS 62.0, 1, 2, 3",
    ]);
    expect(fps.samples).toBe(3);
    expect(fps.min).toBe(59);
    expect(fps.max).toBe(62);
    expect(fps.avg).toBe(60);
  });

  it("makes no claim about vsync, which the log does not record", () => {
    expect(parseFps(["[1000] FPS 60.2, 1, 2, 3"])).not.toHaveProperty("vsync");
  });

  it("keeps the decimals of the logged frame rate", () => {
    // a frame rate capped at 60 is logged as 59.88, 59.94 and so on;
    // dropping the decimals turned it into 59, which is below 60
    const fps: Fps = parseFps([
      "[1700000000000] FPS 59.88,  2305, 15690,   359",
      "[1700000008000] FPS 59.94,  2305, 15690,   359",
      "[1700000016000] FPS 59.91,  2305, 15690,   359",
    ]);
    expect((fps.points ?? []).map((p: [number, number]) => p[1])).toEqual([
      59.88, 59.94, 59.91,
    ]);
    expect(fps.avg).toBe(60);
  });
});
