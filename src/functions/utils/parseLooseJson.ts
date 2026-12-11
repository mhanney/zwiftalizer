/**
 * Parses the JSON-like text Zwift writes with unquoted keys, e.g.
 * "{StC Rx: 10, Rx Error: 0}" becomes { stcrx: 10, rxerror: 0 }.
 *
 * Returns undefined if the text is malformed, e.g. a line cut short because
 * Zwift stopped while writing it.
 */
function parseLooseJson<T>(text: string): T | undefined {
  const json: string = text
    .toLowerCase()
    .replace(/\s/g, "")
    .replace(/([a-z]+):/g, "\"$1\":");
  try {
    return JSON.parse(json) as T;
  } catch {
    return undefined;
  }
}

export { parseLooseJson };
