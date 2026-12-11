import { MILLISECONDS_IN_A_SECOND } from "../../constants";
import { Expressions } from "../extractor/expressions";
import getMatch from "../extractor/getMatch";

/**
 * Returns the duration of the log file in seconds.
 * Assumes the log has already had times converted to epoch times (use epochify)
 * @param {input} lines - array of log lines
 */
export default function duration(lines: string[]): number {
  const firstTimestamp: number = getMatch(
    lines[0],
    Expressions.timestamp,
  ) as number;
  const lastTimestamp: number = getMatch(
    lines[lines.length - 1],
    Expressions.timestamp,
  ) as number;
  return (lastTimestamp - firstTimestamp) / MILLISECONDS_IN_A_SECOND;
}
