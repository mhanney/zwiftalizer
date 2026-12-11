import { Expressions } from "../extractor/expressions";
import getMatchSeries from "../extractor/getMatchSeries";
import { DataSeries } from "../../types/dataSeries";

function parseAntDisconnects(input: string[]): DataSeries {
  const antSearches: DataSeries = {
    columns: ["time", "disconnects"],
    points: [],
  };

  antSearches.points = getMatchSeries(input, Expressions.antSearches, true);

  return antSearches;
}

export { parseAntDisconnects };
