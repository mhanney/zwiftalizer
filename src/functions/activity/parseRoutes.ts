import { MILLISECONDS_IN_A_SECOND } from "../../constants";
import { RouteSegment } from "../../types/routeSegment";
import { Expressions } from "../extractor/expressions";

/**
 * A route set for less than this is not counted as ridden. Zwift logs the
 * next ride's route in the last second before the next world loads, and can
 * set a route more than once in the first seconds of a ride.
 */
const MIN_ROUTE_SECONDS: number = 10;

interface RouteChange {
  name: string;
  timestamp: number;
}

/** Each "Setting Route:" line, without consecutive repeats of the same route. */
function routeChanges(lines: string[]): RouteChange[] {
  const changes: RouteChange[] = [];
  for (const line of lines) {
    const match: RegExpMatchArray | null =
      Expressions.route.expression.exec(line);
    if (match !== null) {
      const name: string = match[2].trim();
      if (changes.length === 0 || changes[changes.length - 1].name !== name) {
        changes.push({ name, timestamp: parseInt(match[1], 10) });
      }
    }
  }
  return changes;
}

function withoutRepeats(changes: RouteChange[]): RouteChange[] {
  return changes.filter(
    (change: RouteChange, i: number) =>
      i === 0 || changes[i - 1].name !== change.name,
  );
}

/**
 * The routes ridden during an activity, in order.
 *
 * A rider can change route without the world reloading (teleporting to a
 * pace partner, joining an event, choosing a new route), so one activity can
 * cover several routes, and the same route more than once.
 *
 * @param lines the activity's log lines
 * @param previousLines the previous activity's log lines. Older logs set the
 *   route once, before the world loads, so if this activity sets none the
 *   last route set there is used.
 */
function parseRoutes(
  lines: string[],
  previousLines: string[],
  startTimestampMilliseconds: number,
  endTimestampMilliseconds: number,
): RouteSegment[] {
  const changes: RouteChange[] = routeChanges(lines);

  const lastedLongEnough: RouteChange[] = withoutRepeats(
    changes.filter((change: RouteChange, i: number) => {
      const until: number =
        changes[i + 1]?.timestamp ?? endTimestampMilliseconds;
      return (
        until - change.timestamp >= MIN_ROUTE_SECONDS * MILLISECONDS_IN_A_SECOND
      );
    }),
  );

  if (lastedLongEnough.length === 0) {
    const before: RouteChange[] = routeChanges(previousLines);
    if (before.length === 0) {
      return [];
    }
    return [
      {
        name: before[before.length - 1].name,
        startTimestampMilliseconds,
        durationSeconds:
          (endTimestampMilliseconds - startTimestampMilliseconds) /
          MILLISECONDS_IN_A_SECOND,
      },
    ];
  }

  return lastedLongEnough.map((change: RouteChange, i: number) => ({
    name: change.name,
    startTimestampMilliseconds: change.timestamp,
    durationSeconds:
      ((lastedLongEnough[i + 1]?.timestamp ?? endTimestampMilliseconds) -
        change.timestamp) /
      MILLISECONDS_IN_A_SECOND,
  }));
}

/** Seconds on each route, longest first. */
function timeByRoute(segments: RouteSegment[]): [string, number][] {
  const totals: Map<string, number> = new Map();
  for (const segment of segments) {
    totals.set(
      segment.name,
      (totals.get(segment.name) ?? 0) + segment.durationSeconds,
    );
  }
  return [...totals].sort(
    (a: [string, number], b: [string, number]) => b[1] - a[1],
  );
}

/** The route ridden for the longest in total; undefined if there is none. */
function mainRoute(segments: RouteSegment[]): string | undefined {
  return timeByRoute(segments)[0]?.[0];
}

export { parseRoutes, mainRoute, timeByRoute };
