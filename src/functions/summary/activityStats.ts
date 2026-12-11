import { MILLISECONDS_IN_A_SECOND } from "../../constants";
import { Activity } from "../../types/activity";
import { RouteSegment } from "../../types/routeSegment";
import { timeByRoute } from "../activity/parseRoutes";
import { avg, correlation, percentile } from "../utils/arrayStats";

/** The correlation is measured over this much of the start of the activity first. */
const EARLY_WINDOW_MINUTES: number = 30;

/** Fewer samples than this is too few for the correlation to mean anything. */
const MIN_CORRELATION_SAMPLES: number = 20;

/**
 * The "inverse, threshold 0.35" of the fps vs udp_stc checks in
 * DIAGNOSTICS.txt: the check is met at this coefficient or lower.
 */
const INVERSE_CORRELATION_THRESHOLD: number = -0.35;

/**
 * The check also needs frame rate to be at least this fraction lower in the
 * busiest minutes than in the quietest. A frame rate held steady by vsync or
 * a frame rate cap wobbles by a fraction of a frame, and that wobble alone
 * can correlate with the packet rate.
 */
const MIN_FPS_DROP_FRACTION: number = 0.05;

interface RouteFps {
  name: string;
  seconds: number;
  fpsAvg: number | undefined;
  fpsPc1: number | undefined;
  samples: number;
}

interface FpsUdpCorrelation {
  /** Pearson coefficient, -1 to 1. Negative: fps falls as packets rise. */
  coefficient: number;
  /** The part of the activity the coefficient was measured over. */
  window: "first 30 min" | "whole ride";
  samples: number;
  /** Average fps in the third of samples with the most packets. */
  fpsWhenBusiest: number;
  /** Average fps in the third of samples with the fewest packets. */
  fpsWhenQuietest: number;
  /**
   * Whether the "fps vs udp_stc" check is met: the coefficient is at or below
   * the threshold and frame rate really is lower in the busiest minutes.
   */
  met: boolean;
}

/**
 * Frame rate on each route of an activity, longest route first, so that a
 * demanding route stands out from the others ridden in the same activity.
 */
function fpsByRoute(activity: Pick<Activity, "routes" | "fps">): RouteFps[] {
  const fpsPoints: [number, number][] = activity.fps?.points ?? [];

  return timeByRoute(activity.routes).map(
    ([name, seconds]: [string, number]) => {
      const segments: RouteSegment[] = activity.routes.filter(
        (segment: RouteSegment) => segment.name === name,
      );
      const values: number[] = fpsPoints
        .filter(([time]: [number, number]) =>
          segments.some(
            (segment: RouteSegment) =>
              time >= segment.startTimestampMilliseconds &&
              time <
                segment.startTimestampMilliseconds +
                  segment.durationSeconds * MILLISECONDS_IN_A_SECOND,
          ),
        )
        .map(([, fps]: [number, number]) => fps);

      return {
        name,
        seconds,
        fpsAvg: values.length ? Math.round(avg(values)) : undefined,
        fpsPc1: values.length ? Math.round(percentile(values, 1)) : undefined,
        samples: values.length,
      };
    },
  );
}

/** Average fps of [fps, packets] samples. */
function averageFps(samples: [number, number][]): number {
  return avg(samples.map(([fps]: [number, number]) => fps));
}

type CorrelationInput = Pick<
  Activity,
  "startTimestampMilliseconds" | "fps" | "networkMetricsUdp"
>;

/**
 * The correlation up to a time. Undefined when there are too few samples, or
 * fps or the packet rate never changes.
 */
function correlateUntil(
  activity: CorrelationInput,
  window: FpsUdpCorrelation["window"],
  windowEnd: number,
): FpsUdpCorrelation | undefined {
  const fpsPoints: [number, number][] = activity.fps?.points ?? [];
  const udpPoints: number[][] = activity.networkMetricsUdp?.points ?? [];

  // [average fps, server-to-client packets] for each UDP metrics line
  const samples: [number, number][] = [];
  let from: number = activity.startTimestampMilliseconds;

  for (const [time, stc] of udpPoints) {
    if (time > windowEnd) {
      break;
    }
    const since: number = from;
    const fps: number[] = fpsPoints
      .filter(([t]: [number, number]) => t > since && t <= time)
      .map(([, value]: [number, number]) => value);
    if (fps.length > 0) {
      samples.push([avg(fps), stc]);
    }
    from = time;
  }

  if (samples.length < MIN_CORRELATION_SAMPLES) {
    return undefined;
  }

  const coefficient: number = correlation(
    samples.map(([fps]: [number, number]) => fps),
    samples.map(([, stc]: [number, number]) => stc),
  );
  if (Number.isNaN(coefficient)) {
    return undefined;
  }

  const quietestFirst: [number, number][] = [...samples].sort(
    (a: [number, number], b: [number, number]) => a[1] - b[1],
  );
  const third: number = Math.floor(samples.length / 3);
  const busiest: number = averageFps(quietestFirst.slice(-third));
  const quietest: number = averageFps(quietestFirst.slice(0, third));
  return {
    coefficient: Math.round(coefficient * 100) / 100,
    window,
    samples: samples.length,
    fpsWhenBusiest: Math.round(busiest),
    fpsWhenQuietest: Math.round(quietest),
    met:
      coefficient <= INVERSE_CORRELATION_THRESHOLD &&
      quietest - busiest >= quietest * MIN_FPS_DROP_FRACTION,
  };
}

/**
 * How closely frame rate follows the rate of server-to-client UDP packets,
 * which rises with the number of riders nearby. This is the "fps vs udp_stc"
 * correlation check in DIAGNOSTICS.txt: a clearly negative coefficient means
 * frame rate drops when more riders are around, which points at the CPU.
 *
 * Zwift logs UDP metrics about once a minute and fps every few seconds, so
 * each sample pairs one UDP metrics line with the average fps since the
 * previous one.
 *
 * The first 30 minutes are measured first: that is where a bunch start
 * shows, before a long ride dilutes it. If that does not meet the check, the
 * whole ride is measured, and used if it does meet it.
 *
 * Returns undefined when neither has enough samples, or fps or the packet
 * rate never changes.
 */
function correlateFpsWithUdp(
  activity: CorrelationInput,
): FpsUdpCorrelation | undefined {
  const early: FpsUdpCorrelation | undefined = correlateUntil(
    activity,
    "first 30 min",
    activity.startTimestampMilliseconds +
      EARLY_WINDOW_MINUTES * 60 * MILLISECONDS_IN_A_SECOND,
  );
  if (early?.met) {
    return early;
  }

  const whole: FpsUdpCorrelation | undefined = correlateUntil(
    activity,
    "whole ride",
    Infinity,
  );
  if (whole?.met) {
    return whole;
  }

  return early ?? whole;
}

export {
  fpsByRoute,
  correlateFpsWithUdp,
  RouteFps,
  FpsUdpCorrelation,
  INVERSE_CORRELATION_THRESHOLD,
};
