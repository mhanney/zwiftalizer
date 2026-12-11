import { Expressions } from "../extractor/expressions";
import { Fps } from "../../types/fps";
import getMatchSeries from "../extractor/getMatchSeries";
import { calculateColumnStats } from "../utils/arrayStats";

function parseFps(input: string[]): Fps {
  const fps: Fps = {
    min: undefined,
    max: undefined,
    avg: NaN,
    pc1: NaN,
    stdev: NaN,
    samples: 0,
    columns: ["time", "fps"],
    points: [],
  };

  fps.points = getMatchSeries(input, Expressions.fpsValue);

  // Calculate statistics for FPS values (column index 1)
  const fpsStats: ReturnType<typeof calculateColumnStats> =
    calculateColumnStats(fps.points, 1);

  // the statistics are whole frames; the points keep the logged decimals
  fps.min = fpsStats.min === undefined ? undefined : Math.round(fpsStats.min);
  fps.max = fpsStats.max === undefined ? undefined : Math.round(fpsStats.max);
  fps.avg = isNaN(fpsStats.avg) ? NaN : Math.round(fpsStats.avg);
  fps.pc1 = isNaN(fpsStats.percentile(1))
    ? NaN
    : Math.round(fpsStats.percentile(1));
  fps.stdev = isNaN(fpsStats.stdev) ? NaN : Math.round(fpsStats.stdev);
  fps.samples = fps.points.length;

  return fps;
}

export { parseFps };
