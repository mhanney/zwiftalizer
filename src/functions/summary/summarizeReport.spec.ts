import { summarizeReport } from "./summarizeReport";
import { Report } from "../../types/report";
import { Activity } from "../../types/activity";
import { PlatformType } from "../../types/platforms";

const URL: string = "https://example.com/DIAGNOSTICS.txt";

function series(points: [number, number][] = []): {
  columns: string[];
  points: [number, number][];
} {
  return { columns: ["time", "value"], points };
}

function makeActivity(overrides: Partial<Activity> = {}): Activity {
  return {
    logStartLineIndex: 0,
    logEndLineIndex: 0,
    worldId: 1,
    world: "Watopia",
    route: undefined,
    routes: [],
    startTime: undefined,
    startTimestampMilliseconds: 0,
    endTimestampMilliseconds: 0,
    endTime: undefined,
    durationSeconds: 3600,
    durationFormatted: undefined,
    humanizedDuration: undefined,
    fps: undefined,
    antDisconnects: series(),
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
    bleFtmsResends: series(),
    bleFtmsTrainerResets: series(),
    networkTimeoutsUdp: series(),
    networkErrorsUdp: series(),
    networkDisconnectsUdp: series(),
    networkConnectionAttemptsUdp: series(),
    networkTimeoutsTcp: series(),
    networkDisconnectsTcp: series(),
    networkErrorsTcp: series(),
    networkMetricsUdp: {
      columns: [],
      points: [],
      minStc: undefined,
      maxStc: undefined,
      avgStc: 0,
      minCts: undefined,
      maxCts: undefined,
      avgCts: 0,
    },
    worldClockOffsets: series(),
    latencyTestFailures: { columns: [], points: [] },
    antFetTransferFails: series(),
    ...overrides,
  };
}

function makeReport(activities: Activity[]): Report {
  return {
    version: "test",
    id: "test",
    session: {
      startTimestampMilliseconds: 0,
      startDateTime: undefined,
      endTimestampMilliseconds: 0,
      endDateTime: undefined,
      durationInSeconds: 3600,
      durationFormatted: undefined,
      humanizedDuration: undefined,
      loadingTime: undefined,
      gameVersion: "1.72.0",
      launcherVersion: undefined,
      playerId: "987654",
      emailAddress: "rider@example.com",
      antDevices: [],
      bleDevicesNative: [],
      bleDevicesCompanion: [],
      bleDevicesLan: [],
    },
    system: {
      device: "PC",
      platformType: PlatformType.PC,
      platformName: "PC",
      cpuVendor: "Intel",
      cpuName: "Core i3-12100F",
      gpuVendor: "NVIDIA",
      gpuRenderer: "NVIDIA GeForce GTX 1650",
      gfxVendorMatchFound: true,
      gfxVendorMatch: "GTX 1650",
      ram: "16GB",
      resolution: "2160",
      profile: "ultra",
      shadowResolution: undefined,
      openGlMajor: undefined,
      openGlMinor: undefined,
    },
    activities,
  };
}

describe("summarizeReport", () => {
  it("leaves out personal data", () => {
    const summary: string = summarizeReport(makeReport([makeActivity()]), URL);
    expect(summary).not.toContain("rider@example.com");
    expect(summary).not.toContain("987654");
  });

  it("includes the rules link and system details", () => {
    const summary: string = summarizeReport(makeReport([makeActivity()]), URL);
    expect(summary).toContain(URL);
    expect(summary).toContain("- gpu: NVIDIA GeForce GTX 1650");
    expect(summary).toContain("- system.resolution: 2160p");
    expect(summary).toContain("- system.profile (graphics profile): ultra");
  });

  it("skips menu activities and keeps only the last 10 rides", () => {
    const rides: Activity[] = Array.from(
      { length: 12 },
      (_: unknown, i: number) => makeActivity({ route: `route-${i}` }),
    );
    const summary: string = summarizeReport(
      makeReport([makeActivity({ worldId: 0, world: "Menu" }), ...rides]),
      URL,
    );
    expect(summary).not.toContain("Menu");
    expect(summary).not.toContain("route-1,");
    expect(summary).toContain("route-2,");
    expect(summary).toContain("route-11,");
    expect(summary).toContain("2 earlier activities omitted");
  });

  it("reports long UDP disconnects", () => {
    const summary: string = summarizeReport(
      makeReport([
        makeActivity({
          networkDisconnectsUdp: series([
            [1, 3],
            [2, 8],
            [3, 10],
          ]),
        }),
      ]),
      URL,
    );
    expect(summary).toContain(
      "- networkDisconnectsUdp: 3 (2 lasting 6s or more, totalling 18s; longest 10s)",
    );
  });

  it("counts only error Bluetooth disconnects per device", () => {
    const activity: Activity = makeActivity();
    activity.bleDisconnects = {
      columns: [],
      points: [
        { timestamp: 1, deviceName: "KICKR", isDeliberate: false },
        { timestamp: 2, deviceName: "KICKR", isDeliberate: false },
        { timestamp: 3, deviceName: "HRM", isDeliberate: true },
      ],
      summary: {
        totalDisconnects: 3,
        errorDisconnects: 2,
        deliberateDisconnects: 1,
      },
    };
    const summary: string = summarizeReport(makeReport([activity]), URL);
    expect(summary).toContain("- bleDisconnects: 2 error, 1 deliberate");
    expect(summary).toContain("- bleDisconnects by device: KICKR 2");
    expect(summary).not.toContain("HRM 1");
  });
});
