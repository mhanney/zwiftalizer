import { mainRoute, parseRoutes } from "./parseRoutes";
import { RouteSegment } from "../../types/routeSegment";

const START: number = 1_700_000_000_000;
const MINUTE: number = 60_000;
const END: number = START + 60 * MINUTE;

// the format since about 2024
function setRoute(msAfterStart: number, name: string): string {
  return `[${START + msAfterStart}] INFO LEVEL: [Route] Setting Route:   ${name}`;
}

function names(segments: RouteSegment[]): string[] {
  return segments.map((s: RouteSegment) => s.name);
}

describe("parseRoutes", () => {
  it("reads a route in the current log format", () => {
    expect(
      parseRoutes([setRoute(5000, "Tempus Fugit")], [], START, END),
    ).toEqual([
      {
        name: "Tempus Fugit",
        startTimestampMilliseconds: START + 5000,
        durationSeconds: 3595,
      },
    ]);
  });

  it("reads a route in the older format, with no prefix", () => {
    const lines: string[] = [
      `[${START + 1000}] Select Route in DropIn Dialog Constructor`,
      `[${START + 1000}] Setting Route:   Knickerbocker`,
    ];
    expect(names(parseRoutes(lines, [], START, END))).toEqual([
      "Knickerbocker",
    ]);
  });

  it("ignores the group event line that also says 'Setting route'", () => {
    const lines: string[] = [
      `[${START + 1000}] GroupEvents: Setting route:   Bigger Loop, 2139708890`,
    ];
    expect(parseRoutes(lines, [], START, END)).toEqual([]);
  });

  it("treats repeats of the same route as one segment", () => {
    const lines: string[] = [
      setRoute(5000, "Tempus Fugit"),
      setRoute(6000, "Tempus Fugit"),
      setRoute(30 * MINUTE, "Tempus Fugit"),
    ];
    expect(parseRoutes(lines, [], START, END)).toHaveLength(1);
  });

  it("lists each route ridden, in order, with how long it lasted", () => {
    const lines: string[] = [
      setRoute(0, "Bigger Loop"),
      setRoute(10 * MINUTE, "Volcano Flat"),
      setRoute(40 * MINUTE, "Bigger Loop"),
    ];
    expect(
      parseRoutes(lines, [], START, END).map((s: RouteSegment) => [
        s.name,
        s.durationSeconds,
      ]),
    ).toEqual([
      ["Bigger Loop", 600],
      ["Volcano Flat", 1800],
      ["Bigger Loop", 1200],
    ]);
  });

  it("drops a route set just before the next world loads", () => {
    // Zwift logs the next ride's route in the last second of this activity
    const lines: string[] = [
      setRoute(5000, "The Fan Flats"),
      setRoute(60 * MINUTE - 500, "Astoria Line 8"),
    ];
    const segments: RouteSegment[] = parseRoutes(lines, [], START, END);
    expect(names(segments)).toEqual(["The Fan Flats"]);
    expect(segments[0].durationSeconds).toBe(3595);
  });

  it("drops a route that lasted only a few seconds and rejoins its neighbours", () => {
    const lines: string[] = [
      setRoute(0, "Bigger Loop"),
      setRoute(10 * MINUTE, "Volcano Flat"),
      setRoute(10 * MINUTE + 3000, "Bigger Loop"),
    ];
    expect(
      parseRoutes(lines, [], START, END).map((s: RouteSegment) => [
        s.name,
        s.durationSeconds,
      ]),
    ).toEqual([["Bigger Loop", 3600]]);
  });

  it("falls back to the route chosen before the world loaded", () => {
    const previous: string[] = [
      `[${START - 9000}] Setting Route:   Watopia Hilly Route`,
      `[${START - 2000}] Setting Route:   Greater London Flat`,
    ];
    expect(parseRoutes([], previous, START, END)).toEqual([
      {
        name: "Greater London Flat",
        startTimestampMilliseconds: START,
        durationSeconds: 3600,
      },
    ]);
  });

  it("returns nothing when no route was logged", () => {
    expect(parseRoutes([`[${START}] x`], [`[${START}] y`], START, END)).toEqual(
      [],
    );
  });
});

describe("mainRoute", () => {
  it("is undefined with no routes", () => {
    expect(mainRoute([])).toBeUndefined();
  });

  it("is the route ridden for the longest in total", () => {
    const segment = (name: string, durationSeconds: number): RouteSegment => ({
      name,
      startTimestampMilliseconds: 0,
      durationSeconds,
    });
    expect(
      mainRoute([
        segment("Watopia's Waistband", 700),
        segment("Volcano Flat", 500),
        segment("Watopia's Waistband", 200),
        segment("Volcano Flat", 600),
      ]),
    ).toBe("Volcano Flat");
  });
});
