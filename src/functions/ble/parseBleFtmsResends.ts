import { Expressions } from "../extractor/expressions";
import getMatchSeries from "../extractor/getMatchSeries";
import { DataSeries } from "../../types/dataSeries";

function parseBleFtmsResends(input: string[]): DataSeries {
  const series: DataSeries = {
    columns: ["time", "value"],
    points: [],
  };

  series.points = getMatchSeries(input, Expressions.bleFtmsResends, true);
  return series;
}

export { parseBleFtmsResends };
