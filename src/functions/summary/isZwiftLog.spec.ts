import { isZwiftLog } from "./isZwiftLog";
import { summarizeReport } from "./summarizeReport";
import { parseLog } from "../main/parseLog";
import { Report } from "../../types/report";

describe("isZwiftLog", () => {
  it("rejects a text file that is not a Zwift log", () => {
    expect(isZwiftLog(parseLog("hello\nworld\n", "x"))).toBe(false);
  });

  it("rejects an empty file", () => {
    expect(isZwiftLog(parseLog("", "x"))).toBe(false);
  });

  it("rejects timestamped lines from some other program", () => {
    expect(
      isZwiftLog(parseLog("[10:00:00] started\n[10:00:01] done", "x")),
    ).toBe(false);
  });

  it("accepts a log with a game version", () => {
    expect(
      isZwiftLog(
        parseLog(
          "[10:00:00] Log Time: 10:00:00 2024-01-15\n[10:00:01] Game Version: 1.60.0",
          "x",
        ),
      ),
    ).toBe(true);
  });

  it("accepts a log with an activity but no game version", () => {
    expect(
      isZwiftLog(
        parseLog(
          "[10:00:00] Log Time: 10:00:00 2024-01-15\n[10:00:03] GAME_LoadLevel() worldID = 1\n[10:05:00] x",
          "x",
        ),
      ),
    ).toBe(true);
  });
});

describe("summarizeReport with missing values", () => {
  it("says the resolution is unknown rather than 'Unknownp'", () => {
    const summary: string = summarizeReport(
      parseLog(
        "[10:00:00] Log Time: 10:00:00 2024-01-15\n[10:00:01] Game Version: 1.60.0",
        "x",
      ),
      "https://example.com/DIAGNOSTICS.txt",
    );
    expect(summary).toContain("- system.resolution: unknown");
    expect(summary).not.toContain("Unknownp");
  });
});

describe("sessions longer than a day", () => {
  it("reports the full duration", () => {
    const report: Report = parseLog(
      "[10:00:00] Log Time: 10:00:00 2024-01-15\n[8:00:00] a\n[16:00:00] b",
      "x",
    );
    expect(report.session.durationFormatted).toBe("30:00:00");
    expect(report.session.humanizedDuration).toBe("30 hrs 0 mins");
  });
});

describe("summarizeReport fps line", () => {
  it("does not mention vsync", () => {
    const summary: string = summarizeReport(
      parseLog(
        "[10:00:00] Log Time: 10:00:00 2024-01-15\n[10:00:03] GAME_LoadLevel() worldID = 1\n[10:00:04] FPS 60.2, 1, 2, 3\n[10:00:09] x",
        "x",
      ),
      "https://example.com/DIAGNOSTICS.txt",
    );
    expect(summary).toContain("- fps: avg 60");
    expect(summary).not.toMatch(/vsync/i);
  });
});

describe("summarizeReport routes", () => {
  const head: string =
    "[10:00:00] Log Time: 10:00:00 2024-01-15\n[10:00:05] GAME_LoadLevel()  worldID = 1\n";

  it("names the route in the activity heading", () => {
    const summary: string = summarizeReport(
      parseLog(
        `${head}[10:00:20] INFO LEVEL: [Route] Setting Route:   Tempus Fugit\n[11:00:00] x`,
        "x",
      ),
      "https://example.com/d",
    );
    expect(summary).toContain("route Tempus Fugit");
    expect(summary).not.toContain("routes ridden");
  });

  it("lists time on each route when there was more than one", () => {
    const summary: string = summarizeReport(
      parseLog(
        `${head}[10:00:20] INFO LEVEL: [Route] Setting Route:   Bigger Loop\n[10:10:20] INFO LEVEL: [Route] Setting Route:   Volcano Flat\n[11:00:20] x`,
        "x",
      ),
      "https://example.com/d",
    );
    expect(summary).toContain("route Volcano Flat");
    expect(summary).toContain(
      "- routes ridden: Volcano Flat 50 min; Bigger Loop 10 min",
    );
  });
});
