import { UNKNOWN } from "../../constants";
import { Report } from "../../types/report";

/**
 * False if the parsed text has none of the things every Zwift Log.txt has:
 * a game version, or at least one world load. Use it to reject the wrong file.
 */
export function isZwiftLog(report: Report): boolean {
  const gameVersion: string | undefined = report.session.gameVersion;
  const hasGameVersion: boolean = !!gameVersion && gameVersion !== UNKNOWN;
  return hasGameVersion || report.activities.length > 0;
}
