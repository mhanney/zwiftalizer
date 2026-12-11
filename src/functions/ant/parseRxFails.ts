import { Expressions, CHANNEL_ID } from "../extractor/expressions";
import { RxFails } from "../../types/rxFails";
import getMatchSeries from "../extractor/getMatchSeries";
import { FOUR_HZ } from "../../constants";

function parseRxFails(
  input: string[],
  channelId: number,
  seriesLabel: string,
  axisSeconds: [number, number][],
): RxFails {
  const rxFails: RxFails = {
    samples: 0,
    failureRate: undefined,
    label: seriesLabel,
    columns: ["time", "value"],
    points: [],
  };

  rxFails.points = getMatchSeries(
    input,
    Expressions.rxFailValue,
    true,
    CHANNEL_ID,
    `${channelId}`,
  );

  // each point is [second, failures in that second]
  const totalFailures: number = rxFails.points.reduce(
    (sum: number, point: [number, number]) => sum + point[1],
    0,
  );

  // number of seconds that had at least one failure
  rxFails.samples = rxFails.points.length;

  // Every device is assumed to transmit at 4 Hz. A speed/cadence sensor that
  // transmits at 2 Hz is expected to send twice as many messages as it does,
  // so its failure rate is understated.
  const totalPointsPossible: number = FOUR_HZ * axisSeconds.length;

  rxFails.failureRate =
    Math.round(totalFailures / totalPointsPossible / 0.0001) / 100;

  return rxFails;
}

export { parseRxFails };
