import zeroPad from "../format/zeroPad";
import toArray from "../format/toArray";
import { Expressions } from "../extractor/expressions";
import getMatch from "../extractor/getMatch";
import {
  MILLISECONDS_IN_A_DAY,
  formatUtcDate,
  parseHms,
  parseUtc,
  startOfUtcDay,
} from "../format/utcTime";

const FULL_DATE_TIME: RegExp =
  /^(\d{4}-\d{1,2}-\d{1,2})[ T](\d{1,2}:\d{2}:\d{2})(?:\.\d+)?$/;

/**
 * A time of day that goes backwards by no more than this is a clock adjustment
 * (NTP correction, end of daylight saving), not a new day.
 */
const MAX_CLOCK_STEP_BACK_SECONDS: number = 3600;

interface TimeEntry {
  dateTime: string | undefined;
  unixtimestamp: number | undefined;
}

/**
 * Prefixes each log line with a millisecond timestamp.
 *
 * Zwift writes local wall-clock times with no time zone, so they are encoded as
 * if they were UTC: format them with UTC methods (e.g. toISOString) to get back
 * exactly the time shown in the log, on any machine.
 */
export default function epochify(str: string): string[] {
  // get all the log entries into an array
  const entries: string[] = toArray(str);

  const start: string = getMatch(entries, Expressions.startDateTime) as string;

  const lines: string[] = [];

  const previousTime: TimeEntry = {
    dateTime: undefined,
    unixtimestamp: undefined,
  };

  // set to beginning of the day the log started ("Log Time: H:mm:ss YYYY-MM-DD").
  // Without a usable Log Time line (getMatch returns "Unknown") the date is
  // unknown, so use today (UTC), as moment did.
  const [startTime, startDate] = (start ?? "").trim().split(/\s+/);
  const startMs: number = parseUtc(startTime ?? "", startDate ?? "");
  let logDay: number = startOfUtcDay(
    Number.isNaN(startMs) ? Date.now() : startMs,
  );

  // latest time of day seen on the current day, in seconds, so that we know
  // when to add 24 hours to the day
  let lastSecondsOfDay: number | undefined = undefined;

  let logDayFormatted: string = formatUtcDate(logDay);

  // Cache for timestamp calculations to avoid repeated parsing
  const timestampCache: Map<string, number> = new Map();

  const max: number = entries.length;

  for (let i: number = 0; i < max; i = i + 1) {
    const indexOfBracket: number = entries[i].indexOf("]");

    const stamp: string = entries[i].substring(1, indexOfBracket);

    // plus 2 to pass over the space
    const value: string = entries[i].substring(indexOfBracket + 2);

    // Some lines carry a full "[YYYY-MM-DD HH:mm:ss(.SSS)]" stamp; use its date directly.
    const full: RegExpMatchArray | null = stamp.match(FULL_DATE_TIME);

    let time: string = "";
    let date: string = "";

    if (full) {
      date = full[1];
      time = zeroPad(full[2]);
    } else {
      time = zeroPad(stamp);

      const hms: ReturnType<typeof parseHms> = parseHms(time);

      if (hms) {
        const secondsOfDay: number =
          hms.hours * 3600 + hms.minutes * 60 + hms.seconds;

        if (
          lastSecondsOfDay === undefined ||
          secondsOfDay >= lastSecondsOfDay
        ) {
          lastSecondsOfDay = secondsOfDay;
        } else if (
          lastSecondsOfDay - secondsOfDay >
          MAX_CLOCK_STEP_BACK_SECONDS
        ) {
          // assuming the log is in time ascending, a time of day well before
          // the previous one means we have gone into a new day
          lastSecondsOfDay = secondsOfDay;
          logDay = logDay + MILLISECONDS_IN_A_DAY;
          logDayFormatted = formatUtcDate(logDay);
        }
        // otherwise the clock stepped back a little: same day. The line is
        // dropped below because it is earlier than the previous one.
      }

      date = logDayFormatted;
    }

    const dateTime: string = `${time} ${date}`;

    // if time has not changed, use previous to save calling the slow Date.parse function more than necessary
    if (previousTime.dateTime && previousTime.dateTime === dateTime) {
      lines.push(`[${previousTime.unixtimestamp}] ${value}`);
    } else {
      // Check cache first
      const cacheKey: string = dateTime;
      let unixtimestamp: number = 0;

      if (timestampCache.has(cacheKey)) {
        unixtimestamp = timestampCache.get(cacheKey)!;
      } else {
        unixtimestamp = parseUtc(time, date);

        // Cache the result for future use
        timestampCache.set(cacheKey, unixtimestamp);
      }

      // If the new time is before the previous time, then skip the line.
      // This can happen if the system clock is adjusted mid game by NTP.
      if (
        previousTime.unixtimestamp !== undefined &&
        previousTime.unixtimestamp > unixtimestamp
      ) {
        continue;
      }

      lines.push(`[${unixtimestamp}] ${value}`);
      previousTime.dateTime = dateTime;
      previousTime.unixtimestamp = unixtimestamp;
    }
  }
  return lines;
}
