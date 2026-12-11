/**
 * Minimal UTC date helpers (replaces moment).
 *
 * Log times are local wall-clock times with no zone, encoded as if they were
 * UTC, so all arithmetic and formatting here is UTC-only.
 */

export const MILLISECONDS_IN_A_DAY: number = 86_400_000;

/**
 * Parses "H:mm:ss" and "YYYY-MM-DD" as a UTC time, in milliseconds.
 * Returns NaN if either part is malformed or out of range.
 */
export function parseUtc(time: string, date: string): number {
  const t: RegExpMatchArray | null = time.match(/^(\d{1,2}):(\d{2}):(\d{2})$/);
  const d: RegExpMatchArray | null = date.match(
    /^(\d{4})-(\d{1,2})-(\d{1,2})$/,
  );
  if (!t || !d) {
    return NaN;
  }
  const [hours, minutes, seconds] = [Number(t[1]), Number(t[2]), Number(t[3])];
  const [year, month, day] = [Number(d[1]), Number(d[2]), Number(d[3])];
  if (hours > 23 || minutes > 59 || seconds > 59) {
    return NaN;
  }
  const ms: number = Date.UTC(year, month - 1, day, hours, minutes, seconds);
  // reject dates that Date.UTC would roll over, e.g. 2024-02-30
  return new Date(ms).getUTCDate() === day ? ms : NaN;
}

/** Midnight UTC of the given time, in milliseconds. */
export function startOfUtcDay(ms: number): number {
  return Math.floor(ms / MILLISECONDS_IN_A_DAY) * MILLISECONDS_IN_A_DAY;
}

function iso(ms: number): string | undefined {
  return Number.isFinite(ms) ? new Date(ms).toISOString() : undefined;
}

/** "YYYY-MM-DD" */
export function formatUtcDate(ms: number): string {
  return iso(ms)?.slice(0, 10) ?? "Invalid date";
}

/** "HH:mm:ss" */
export function formatUtcTime(ms: number): string {
  return iso(ms)?.slice(11, 19) ?? "Invalid date";
}

/** "YYYY-MM-DDTHH:mm:ss" */
export function formatUtcDateTime(ms: number): string {
  return iso(ms)?.slice(0, 19) ?? "Invalid date";
}

/** Parses "h:m:s" into its parts; undefined if malformed (e.g. negative values). */
export function parseHms(
  str: string,
): { hours: number; minutes: number; seconds: number } | undefined {
  const m: RegExpMatchArray | null = str.match(/^(\d+):(\d+)(?::(\d+))?$/);
  if (!m) {
    return undefined;
  }
  return {
    hours: Number(m[1]),
    minutes: Number(m[2]),
    seconds: Number(m[3] ?? 0),
  };
}
