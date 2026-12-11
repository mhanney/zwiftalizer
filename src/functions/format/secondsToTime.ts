import { formatUtcTime } from "./utcTime";

/**
 * Convert seconds to time string (HH:mm:ss).
 *
 * @param Number input
 *
 * @return String
 */
export default function secondsToTime(input: number): string {
  return formatUtcTime(input * 1000);
}
