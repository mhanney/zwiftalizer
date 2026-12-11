/* eslint-disable no-console */

import { Session } from "../../types/session";
import duration from "./duration";
import humanizeDuration from "../format/humanizeDuration";
import toHoursMinutesSeconds from "../format/toHoursMinutesSeconds";
import getMatch from "../extractor/getMatch";
import { Expressions } from "../extractor/expressions";
import { MILLISECONDS_IN_A_SECOND } from "../../constants";
import { formatUtcDateTime } from "../format/utcTime";

function parseSession(input: string[]): Session {
  const session: Session = {
    startTimestampMilliseconds: 0,
    startDateTime: undefined,
    endTimestampMilliseconds: 0,
    endDateTime: undefined,
    durationInSeconds: 0,
    durationFormatted: undefined,
    humanizedDuration: undefined,
    loadingTime: undefined,
    gameVersion: undefined,
    launcherVersion: undefined,
    playerId: undefined,
    emailAddress: undefined,
    antDevices: [],
    bleDevicesNative: [],
    bleDevicesCompanion: [],
    bleDevicesLan: [],
    isVideoCaptureEnabled: false,
  };

  // use the 1st timestamp in the input instead. It has already been converted to UTC.
  const startTimestampMatch: RegExpMatchArray | null = input[0].match(
    RegExp("\\[(\\d*)\\]"),
  );
  const startTimestamp: string =
    startTimestampMatch !== null ? startTimestampMatch[1] : "0";

  session.startTimestampMilliseconds = parseInt(startTimestamp, 10);

  session.durationInSeconds = duration(input);

  session.endTimestampMilliseconds =
    session.startTimestampMilliseconds +
    session.durationInSeconds * MILLISECONDS_IN_A_SECOND;

  session.startDateTime = formatUtcDateTime(session.startTimestampMilliseconds);

  session.endDateTime = formatUtcDateTime(session.endTimestampMilliseconds);

  session.durationFormatted = toHoursMinutesSeconds(session.durationInSeconds);

  session.humanizedDuration = humanizeDuration(session.durationFormatted);

  const pairingScreenTimestamp: number | undefined = getMatch(
    input,
    Expressions.pairingScreen,
  ) as number;

  if (pairingScreenTimestamp !== undefined) {
    session.loadingTime = humanizeDuration(
      toHoursMinutesSeconds(
        (pairingScreenTimestamp - session.startTimestampMilliseconds) /
          MILLISECONDS_IN_A_SECOND,
      ),
    );
  }

  session.gameVersion = getMatch(input, Expressions.gameVersion) as string;
  session.launcherVersion = getMatch(
    input,
    Expressions.launcherVersion,
  ) as string;
  session.playerId = getMatch(input, Expressions.playerId) as string;
  session.emailAddress = getMatch(input, Expressions.emailAddress) as string;

  const isVideoCaptureEnabled: string | undefined = getMatch(
    input,
    Expressions.videoCapture,
  ) as string;
  if (isVideoCaptureEnabled !== undefined) {
    session.isVideoCaptureEnabled =
      isVideoCaptureEnabled.toUpperCase() === "ENABLED";
  }

  return session;
}

export { parseSession };
