import { Expressions } from "../extractor/expressions";
import getMatchSeries from "../extractor/getMatchSeries";
import { DataSeries } from "../../types/dataSeries";

function parseWorldClockOffsets(input: string[]): DataSeries {
  const result: DataSeries = {
    columns: ["time", "offset"],
    points: [],
  };

  result.points = getMatchSeries(input, Expressions.worldClockOffset);

  return result;
}

export { parseWorldClockOffsets };
