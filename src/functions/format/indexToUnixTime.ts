export default function indexToUnixTime(index: string): number | undefined {
  const tokens: string[] = index.split("-");
  return !tokens || !(tokens.length > 1) ? undefined : parseInt(tokens[1]);
}
