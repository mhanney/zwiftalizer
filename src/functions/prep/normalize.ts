/**
 * Replaces all combinations of carriage return and newline with single newline,
 * and removes all blank lines
 * @param {string} str - The string
 */
export default function normalize(str: string): string {
  // iOS WARNING lines have no timestamps
  // get only the lines that contain a timestamp

  // Replace carriage return and newline combinations with a single newline
  // and split the string into lines in one go.
  const lines: string[] = str.split(/[\r\n]+/);

  // Filter and process the lines in a single iteration.
  // This avoids the use of `forEach` and a separate array for normalized lines.
  const filteredLines: string[] = lines.filter((line) =>
    /^\[[^\]]*\].*/i.test(line),
  );

  // Join the filtered lines back into a single string.
  return filteredLines.join("\n");
}
