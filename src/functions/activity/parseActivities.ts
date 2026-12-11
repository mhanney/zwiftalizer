import { formatUtcDateTime } from "../format/utcTime";
import { MILLISECONDS_IN_A_SECOND, UNKNOWN } from "../../constants";
import { Activity } from "../../types/activity";
import { EntryType } from "../../types/entryType";
import { Expressions } from "../extractor/expressions";
import { Worlds } from "../../types/worlds";
import getMatch from "../extractor/getMatch";
import humanizeDuration from "../format/humanizeDuration";
import toHoursMinutesSeconds from "../format/toHoursMinutesSeconds";
import mapEntries from "../prep/mapEntries";

/** First (or, in reverse, last) "Setting Route:" entry; undefined if there is none. */
function findRoute(
  entries: string[],
  reverse: boolean = false,
): string | undefined {
  const route: string = getMatch(entries, Expressions.route, reverse) as string;
  return route === UNKNOWN ? undefined : route;
}

function parseActivities(
  input: string[],
  sessionEndTimestampMilliseconds: number,
): Activity[] {
  const activities: Activity[] = [];

  let i: number = 0;
  const j: number = input.length;

  while (i < j) {
    const match: RegExpMatchArray | null =
      Expressions.levelLoad.expression.exec(input[i]);

    if (match !== null && match.length >= 2) {
      const time: number = parseInt(match[1], 10);
      const worldId: number = parseInt(match[2], 10);

      const activity: Activity = {
        logStartLineIndex: i,
        logEndLineIndex: 0,
        worldId,
        world: Worlds.get(worldId) as string,
        route: undefined,
        startTime: undefined,
        startTimestampMilliseconds: time,
        endTimestampMilliseconds: 0,
        endTime: undefined,
        durationSeconds: 0,
        durationFormatted: undefined,
        humanizedDuration: undefined,
        fps: undefined,
        antDisconnects: {
          columns: [],
          points: [],
        },
        antRxFailures: [],
        bleDisconnects: {
          columns: [],
          points: [],
          summary: {
            totalDisconnects: 0,
            errorDisconnects: 0,
            deliberateDisconnects: 0,
          },
        },
        bleFtmsResends: {
          columns: [],
          points: [],
        },
        bleFtmsTrainerResets: {
          columns: [],
          points: [],
        },
        networkTimeoutsUdp: {
          columns: [],
          points: [],
        },
        networkErrorsUdp: {
          columns: [],
          points: [],
        },
        networkDisconnectsUdp: {
          columns: [],
          points: [],
        },
        networkConnectionAttemptsUdp: {
          columns: [],
          points: [],
        },
        networkTimeoutsTcp: {
          columns: [],
          points: [],
        },
        networkErrorsTcp: {
          columns: [],
          points: [],
        },
        networkDisconnectsTcp: {
          columns: [],
          points: [],
        },
        networkMetricsUdp: {
          minStc: 0,
          avgStc: 0,
          maxStc: 0,
          minCts: 0,
          avgCts: 0,
          maxCts: 0,
          columns: [],
          points: [],
        },
        worldClockOffsets: {
          columns: [],
          points: [],
        },
        latencyTestFailures: {
          columns: [],
          points: [],
        },
        xaxis: {
          columns: [],
          points: [],
        },
        antFetTransferFails: {
          columns: [],
          points: [],
        },
      };

      activities.push(activity);
    }

    i = i + 1;
  }

  let previousActivity: Activity | undefined = undefined;

  activities.forEach((activity: Activity, k: number) => {
    let durationSeconds: number = 0;
    if (previousActivity !== undefined) {
      // exclusive: the previous activity ends where this one starts
      previousActivity.logEndLineIndex = activity.logStartLineIndex;
      durationSeconds =
        (activity.startTimestampMilliseconds -
          previousActivity.startTimestampMilliseconds) /
        MILLISECONDS_IN_A_SECOND;
      previousActivity.endTimestampMilliseconds =
        activity.startTimestampMilliseconds;
      previousActivity.durationSeconds = durationSeconds;
    }

    previousActivity = activity;

    // last activity
    if (k === activities.length - 1) {
      activity.logEndLineIndex = i;
      activity.endTimestampMilliseconds = sessionEndTimestampMilliseconds;
      durationSeconds =
        (activity.endTimestampMilliseconds -
          activity.startTimestampMilliseconds) /
        1000;
      activity.durationSeconds = durationSeconds;
    }
  });

  previousActivity = undefined;

  activities.forEach((activity: Activity) => {
    // scan forward looking for Trying to SetRoute() in an event
    // or scan forward looking for "Select Route in DropIn Dialog Constructor"
    // if found, scan for Setting Route: forward in the current activity slice
    // else, use previous activity slice and scan backwards

    // [20:57:07] Setting route to event-specified route.
    // [20:57:07] Trying to SetRoute() in an event
    // [20:57:07] Setting Route:   Greater London Flat

    // [19:28:02] Select Route in DropIn Dialog Constructor
    // [19:28:02] Setting Route:   Knickerbocker

    const currentActivityLogSlice: string[] = input.slice(
      activity.logStartLineIndex,
      activity.logEndLineIndex,
    );
    const mappedEntries: Map<EntryType, string[]> = mapEntries(
      currentActivityLogSlice,
    );

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const routeSetInEvent: number = getMatch(
      mappedEntries.get(EntryType.OTHER) as string[],
      Expressions.routeInEvent,
    ) as number;

    const routeSetInDropInDialog: number = getMatch(
      mappedEntries.get(EntryType.OTHER) as string[],
      Expressions.routeInDropInDialog,
    ) as number;

    // scan forward looking for set route entry
    if (routeSetInEvent !== undefined || routeSetInDropInDialog !== undefined) {
      activity.route = findRoute(
        mappedEntries.get(EntryType.OTHER) as string[],
      );
    }

    if (activity.route === undefined && previousActivity !== undefined) {
      const previousLogSlice: string[] = input.slice(
        previousActivity.logStartLineIndex,
        previousActivity.logEndLineIndex,
      );
      const mappedEntries: Map<EntryType, string[]> =
        mapEntries(previousLogSlice);
      // get the route by looking backwards to the previous activity
      // because chosing a route happens before loading the world for that route
      activity.route = findRoute(
        mappedEntries.get(EntryType.OTHER) as string[],
        true,
      );
    }

    activity.startTime = formatUtcDateTime(activity.startTimestampMilliseconds);
    activity.endTime = formatUtcDateTime(activity.endTimestampMilliseconds);
    activity.durationFormatted = toHoursMinutesSeconds(
      activity.durationSeconds,
    );
    activity.humanizedDuration = humanizeDuration(activity.durationFormatted);

    previousActivity = activity;
  });

  // Figure out if the activity was a group event
  activities.forEach((activity: Activity) => {
    const activityLogSlice: string[] = input.slice(
      activity.logStartLineIndex,
      activity.logEndLineIndex,
    );

    // Extract group event details
    const groupEventDetails: string | undefined = getMatch(
      activityLogSlice,
      Expressions.groupEvent,
    ) as string;
    if (groupEventDetails) {
      const groupEventMatches: RegExpMatchArray | null =
        groupEventDetails.match(Expressions.groupEvent.expression);
      if (groupEventMatches) {
        activity.groupEventDetails = {
          groupName: groupEventMatches[2],
          subgroupName: groupEventMatches[3],
          startTime: groupEventMatches[4],
          isSteeringAvailable: false, // Default value, modify as needed
          isBrakingAvailable: false, // Default value, modify as needed
          isLateJoin: false, // Default value, modify as needed
          isRubberBanding: false, // Default value, modify as needed
        };

        const brakingMatch: string | undefined = getMatch(
          activityLogSlice,
          Expressions.brakingAvailable,
        ) as string;
        if (brakingMatch !== undefined) {
          activity.groupEventDetails.isBrakingAvailable =
            brakingMatch.toUpperCase() === "TRUE";
        }

        const steeringMatch: string | undefined = getMatch(
          activityLogSlice,
          Expressions.steeringAvailable,
        ) as string;
        if (steeringMatch !== undefined) {
          activity.groupEventDetails.isSteeringAvailable =
            steeringMatch.toUpperCase() === "TRUE";
        }

        const lateJoinMatch: string | undefined = getMatch(
          activityLogSlice,
          Expressions.groupEventLateJoin,
        ) as string;
        if (
          lateJoinMatch !== undefined &&
          lateJoinMatch.toUpperCase() !== "UNKNOWN"
        ) {
          activity.groupEventDetails.isLateJoin = true;
        }

        // Extract rubberbanding status
        const rubberbandingMatch: string | undefined = getMatch(
          activityLogSlice,
          Expressions.rubberBanding,
        ) as string;
        if (rubberbandingMatch !== undefined) {
          activity.groupEventDetails.isRubberBanding =
            rubberbandingMatch.toUpperCase() === "ON";
        }
      }
    }
  });

  return activities;
}

export { parseActivities };
