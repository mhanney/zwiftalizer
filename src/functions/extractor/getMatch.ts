import { UNKNOWN } from "../../constants";
import { Extractor } from "./expressions";
import { MatchReturnType } from "../../types/matchTypes";

/**
 * Returns first or last instance of a matched expression
 * @param {input} array of log entries
 */
export default function getMatch(
  input: string[] | string,
  extractor: Extractor,
  reverse: boolean = false,
  expressionSubstitutionKey: string | undefined = undefined,
  expressionSubstitutionValue: string | undefined = undefined,
): string | number | undefined {
  let result: string | number | undefined = undefined;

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

  if (Array.isArray(input)) {
    let found: boolean = false;

    if (reverse) {
      let i: number = input.length - 1;
      const j: number = 0;
      while (i >= j && found === false) {
        ({ result, found } = matchInString(
          expression,
          extractor.matchIndex,
          extractor.returnType,
          input[i],
        ));
        i = i - 1;
      }
    } else {
      let i: number = 0;
      const j: number = input.length;
      while (i < j && found === false) {
        ({ result, found } = matchInString(
          expression,
          extractor.matchIndex,
          extractor.returnType,
          input[i],
        ));
        i = i + 1;
      }
    }
  } else {
    ({ result } = matchInString(
      expression,
      extractor.matchIndex,
      extractor.returnType,
      input,
    ));
  }

  if (extractor.returnType === MatchReturnType.STRING && result === undefined) {
    return UNKNOWN;
  }

  return result;
}

function matchInString(
  expression: RegExp,
  matchIndex: number,
  returnType: MatchReturnType,
  entry: string,
): { result: string | number | undefined; found: boolean } {
  let result: string | number | undefined = undefined;
  let found: boolean = false;

  const match: RegExpMatchArray | null = expression.exec(entry);
  if (match !== null && match[matchIndex] !== null) {
    if (returnType === MatchReturnType.NUMBER) {
      result = parseInt(match[matchIndex], 10);
    } else {
      result = match[matchIndex];
    }
    found = true;
  }

  return { result, found };
}
