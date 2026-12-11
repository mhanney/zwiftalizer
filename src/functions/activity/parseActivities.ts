import { formatUtcDateTime } from "../format/utcTime";
import { MILLISECONDS_IN_A_SECOND } from "../../constants";
import { Activity } from "../../types/activity";
import { Expressions } from "../extractor/expressions";
import { Worlds } from "../../types/worlds";
import getMatch from "../extractor/getMatch";
import humanizeDuration from "../format/humanizeDuration";
import toHoursMinutesSeconds from "../format/toHoursMinutesSeconds";
import { mainRoute, parseRoutes } from "./parseRoutes";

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
        routes: [],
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
    let previousLines: string[] = [];
    if (previousActivity !== undefined) {
      previousLines = input.slice(
        previousActivity.logStartLineIndex,
        previousActivity.logEndLineIndex,
      );
    }

    activity.routes = parseRoutes(
      input.slice(activity.logStartLineIndex, activity.logEndLineIndex),
      previousLines,
      activity.startTimestampMilliseconds,
      activity.endTimestampMilliseconds,
    );
    activity.route = mainRoute(activity.routes);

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
