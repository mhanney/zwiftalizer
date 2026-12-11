import { Extractor } from "../extractor/expressions";
import getMatchSeries from "../extractor/getMatchSeries";
import { DataSeries } from "../../types/dataSeries";

function parseToDataSeries(
  input: string[],
  extractor: Extractor,
  columns: string[] = ["time", "errors"],
  isCounter: boolean = true,
): DataSeries {
  const series: DataSeries = {
    columns,
    points: [],
  };

  series.points = getMatchSeries(input, extractor, isCounter);

  return series;
}

export { parseToDataSeries };
