/**
 * Turns a string into an array of string splitting on `\n`
 * @param {string} str - The string
 */
export default function toArray(str: string): string[] {
  return str.trim().split("\n");
}
