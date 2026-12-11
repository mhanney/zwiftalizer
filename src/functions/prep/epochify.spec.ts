import epochify from "./epochify";

function stamps(log: string): string[] {
  return epochify(log).map((line: string) =>
    new Date(Number(line.slice(1, line.indexOf("]"))))
      .toISOString()
      .slice(0, 19),
  );
}

describe("epochify", () => {
  it("uses the Log Time date for the first line", () => {
    expect(
      stamps("[10:00:00] Log Time: 10:00:00 2024-01-15\n[10:00:01] a"),
    ).toEqual(["2024-01-15T10:00:00", "2024-01-15T10:00:01"]);
  });

  it("moves to the next day when the clock passes midnight", () => {
    expect(
      stamps(
        "[23:59:58] Log Time: 23:59:58 2024-01-15\n[23:59:59] a\n[0:00:01] b\n[0:30:00] c",
      ),
    ).toEqual([
      "2024-01-15T23:59:58",
      "2024-01-15T23:59:59",
      "2024-01-16T00:00:01",
      "2024-01-16T00:30:00",
    ]);
  });

  it("moves to the next day after an overnight gap", () => {
    expect(
      stamps("[22:00:00] Log Time: 22:00:00 2024-01-15\n[7:00:00] a"),
    ).toEqual(["2024-01-15T22:00:00", "2024-01-16T07:00:00"]);
  });

  it("does not add a day when the clock steps back across an hour boundary", () => {
    // e.g. an NTP correction just after the hour
    expect(
      stamps(
        "[9:59:58] Log Time: 09:59:58 2024-01-15\n[10:00:01] a\n[9:59:59] b\n[10:00:05] c",
      ),
    ).toEqual([
      "2024-01-15T09:59:58",
      "2024-01-15T10:00:01",
      // the 9:59:59 line is dropped, as for any line earlier than the one before
      "2024-01-15T10:00:05",
    ]);
  });

  it("does not add a day when the clock goes back one hour (end of daylight saving)", () => {
    expect(
      stamps(
        "[1:30:00] Log Time: 01:30:00 2024-11-03\n[2:00:00] a\n[1:00:00] b\n[1:30:00] c\n[2:00:01] d",
      ),
    ).toEqual([
      "2024-11-03T01:30:00",
      "2024-11-03T02:00:00",
      "2024-11-03T02:00:01",
    ]);
  });

  it("handles several days in one log", () => {
    expect(
      stamps(
        "[23:00:00] Log Time: 23:00:00 2024-01-15\n[1:00:00] a\n[23:30:00] b\n[2:00:00] c",
      ),
    ).toEqual([
      "2024-01-15T23:00:00",
      "2024-01-16T01:00:00",
      "2024-01-16T23:30:00",
      "2024-01-17T02:00:00",
    ]);
  });
});
