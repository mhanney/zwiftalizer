import { Extractor } from "./expressions";
import { Hash } from "../../types/hash";

/**
 * Returns timeseries of matched expression
 * @param {input} array of log entries
 */
export default function getMatchSeries(
  input: string[] | string,
  extractor: Extractor,
  isCounter: boolean = false,
  expressionSubstitutionKey: string | undefined = undefined,
  expressionSubstitutionValue: string | undefined = undefined,
): [number, number][] {
  const points: Hash<number> = {};

  let expression: RegExp = extractor.expression;

  if (
    expressionSubstitutionKey !== undefined &&
    expressionSubstitutionValue !== undefined
  ) {
    const newSource: string = expression.source.replace(
      expressionSubstitutionKey,
      expressionSubstitutionValue,
    );
    expression = new RegExp(newSource, expression.flags);
  }

  let i: number = 0;
  const j: number = input.length;

  while (i < j) {
    const match: RegExpMatchArray | null = expression.exec(input[i]);
    if (match !== null && (isCounter || match[extractor.matchIndex] !== null)) {
      const time: string = match[1];
      const value: number = isCounter
        ? 1
        : parseFloat(match[extractor.matchIndex]); // not parseInt: fps is logged as 59.88
      if (time in points && isCounter) {
        points[time] = points[time] + value;
      } else {
        // if not doing a counter, allow overwriting the value with the last in
        points[time] = value;
      }
    }
    i = i + 1;
  }

  return Object.keys(points).map((key: string) => [
    parseInt(key, 10),
    points[key],
  ]);
}
