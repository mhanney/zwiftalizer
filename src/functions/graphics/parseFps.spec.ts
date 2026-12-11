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
    expect(fps.min).toBe(58);
    expect(fps.max).toBe(62);
    expect(fps.avg).toBe(60);
  });

  it("makes no claim about vsync, which the log does not record", () => {
    expect(parseFps(["[1000] FPS 60.2, 1, 2, 3"])).not.toHaveProperty("vsync");
  });
});
