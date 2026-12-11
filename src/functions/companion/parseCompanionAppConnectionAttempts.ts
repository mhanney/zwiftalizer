import { Expressions } from "../extractor/expressions";
import getMatchSeries from "../extractor/getMatchSeries";
import { DataSeries } from "../../types/dataSeries";

function parseCompanionAppConnectionAttempts(input: string[]): DataSeries {
  const series: DataSeries = {
    columns: ["time", "value"],
    points: [],
  };

  series.points = getMatchSeries(
    input,
    Expressions.companionAppConnectionAttempts,
    true,
  );
  return series;
}

export { parseCompanionAppConnectionAttempts };
