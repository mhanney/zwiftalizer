/** A stretch of an activity ridden on one route. */
interface RouteSegment {
  name: string;
  startTimestampMilliseconds: number;
  durationSeconds: number;
}

export { RouteSegment };
