import { Expressions } from "../extractor/expressions";
import getMatchSeries from "../extractor/getMatchSeries";
import { DataSeries } from "../../types/dataSeries";

function parseAntFetTransferFails(input: string[]): DataSeries {
  const antSearches: DataSeries = {
    columns: ["time", "fails"],
    points: [],
  };

  antSearches.points = getMatchSeries(
    input,
    Expressions.antFetTransferFails,
    true,
  );

  return antSearches;
}

export { parseAntFetTransferFails };
