import { Extractor } from "./expressions";

/**
 *
 * @param input array of lines to seek in
 * @param extractor the regex pattern to use to find
 * @param reverse search backwards if true
 * @param matchAll return all matches in all lines if true, 1st match if false, default false
 * @param expressionSubstitutionKey optional regex entity to substitute with expressionSubstitutionValue
 * @param expressionSubstitutionValue optional value to use in place of expressionSubstitutionKey
 * @returns array of matches tuples
 */
export default function getMatchAllGroups(
  input: string[],
  extractor: Extractor,
  reverse: boolean = false,
  matchAll: boolean = false,
  expressionSubstitutionKey: string | undefined = undefined,
  expressionSubstitutionValue: string | undefined = undefined,
): string[][] {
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

  const results: string[][] = [];
  let found: boolean = false;
  let done: boolean = false;
  let result: string[] = [];

  function processEntry(i: number) {
    ({ result, found } = getMatchInString(expression, input[i]));
    if (found) {
      results.push(result);
      if (matchAll === false) {
        done = true;
      }
    }
  }

  if (reverse) {
    let i: number = input.length - 1;
    const j: number = 0;
    while (i >= j && done === false) {
      processEntry(i);
      i = i - 1;
    }
  } else {
    let i: number = 0;
    const j: number = input.length;
    while (i < j && done === false) {
      processEntry(i);
      i = i + 1;
    }
  }

  return results;
}

function getMatchInString(
  expression: RegExp,
  entry: string,
): { result: string[]; found: boolean } {
  const result: string[] = [];
  let found: boolean = false;

  const matches: RegExpMatchArray | null = expression.exec(entry);
  if (matches !== null && matches.length > 0) {
    /* skip zeroth group - whole thing */
    let i: number = 1;
    const j: number = matches.length;

    while (i < j) {
      const key: number = i;
      if (Object.prototype.hasOwnProperty.call(matches, key)) {
        result.push(matches[key]);
      }
      i = i + 1;
    }

    found = true;
  }

  return { result, found };
}
