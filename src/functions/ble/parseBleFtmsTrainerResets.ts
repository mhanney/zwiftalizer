import { Expressions } from "../extractor/expressions";
import getMatchSeries from "../extractor/getMatchSeries";
import { DataSeries } from "../../types/dataSeries";

function parseBleFtmsTrainerResets(input: string[]): DataSeries {
  const series: DataSeries = {
    columns: ["time", "value"],
    points: [],
  };

  series.points = getMatchSeries(input, Expressions.bleFtmsTrainerResets, true);
  return series;
}

export { parseBleFtmsTrainerResets };
