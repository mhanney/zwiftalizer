import { Report } from "../../types/report";
import { Activity } from "../../types/activity";
import { DataSeries } from "../../types/dataSeries";
import { DevicePairing } from "../../types/devicePairing";
import { UNKNOWN } from "../../constants";
import {
  correlateFpsWithUdp,
  fpsByRoute,
  FpsUdpCorrelation,
  INVERSE_CORRELATION_THRESHOLD,
  RouteFps,
} from "./activityStats";

/** Activities beyond this many (most recent kept) are omitted to keep the summary short. */
const MAX_ACTIVITIES: number = 10;

/** UDP disconnects this long or longer make other riders disappear (see DIAGNOSTICS.txt). */
const LONG_UDP_DISCONNECT_SECONDS: number = 6;

function tidy(s: string | undefined): string {
  return (s ?? "").replace(/\s+/g, " ").trim() || "unknown";
}

function count(series: { points?: unknown[] } | undefined): number {
  return series?.points?.length ?? 0;
}

function sumValues(series: DataSeries | undefined): number {
  return (series?.points ?? []).reduce(
    (sum: number, p: [number, number]) => sum + p[1],
    0,
  );
}

function minutes(seconds: number): string {
  const m: number = Math.round(seconds / 60);
  return m >= 60 ? `${Math.floor(m / 60)} h ${m % 60} min` : `${m} min`;
}

function deviceList(devices: DevicePairing[] | undefined): string {
  if (!devices?.length) {
    return "none";
  }
  return devices
    .map((d: DevicePairing) => `${tidy(d.profile)}: ${tidy(d.model)}`)
    .join("; ");
}

/** Says plainly whether the fps vs udp_stc check is met, so it is not left to judgement. */
function correlationVerdict(correlated: FpsUdpCorrelation): string {
  if (correlated.met) {
    return "check met";
  }
  return correlated.coefficient <= INVERSE_CORRELATION_THRESHOLD
    ? "check not met: frame rate is steady, not dropping (as with vsync or a frame rate cap)"
    : "check not met";
}

function summarizeActivity(activity: Activity, index: number): string[] {
  const lines: string[] = [
    "",
    `## Activity ${index}: ${tidy(activity.world)} (worldId ${activity.worldId})` +
      `${activity.route ? `, route ${tidy(activity.route)}` : ""}, ${minutes(activity.durationSeconds)}`,
  ];

  const routes: RouteFps[] = fpsByRoute(activity);
  if (routes.length > 1) {
    lines.push(
      `- routes ridden: ${routes
        .map(
          (r: RouteFps) =>
            `${tidy(r.name)} ${minutes(r.seconds)}` +
            (r.samples > 0 ? ` (fps avg ${r.fpsAvg}, 1% low ${r.fpsPc1})` : ""),
        )
        .join("; ")}`,
    );
  }

  const fps: Activity["fps"] = activity.fps;
  lines.push(
    fps && fps.samples > 0
      ? `- fps: avg ${fps.avg}, min ${fps.min ?? "?"}, max ${fps.max ?? "?"}, 1% low ${fps.pc1}, stdev ${fps.stdev} (${fps.samples} samples)`
      : "- fps: no samples",
  );

  const correlated: FpsUdpCorrelation | undefined =
    correlateFpsWithUdp(activity);
  lines.push(
    "- fps vs udp_stc correlation" +
      (correlated
        ? ` (${correlated.window}): ${correlated.coefficient}, from ${correlated.samples} one-minute samples; fps averaged ${correlated.fpsWhenBusiest} in the busiest third of minutes and ${correlated.fpsWhenQuietest} in the quietest third; ${correlationVerdict(correlated)}`
        : ": not enough data"),
  );

  // ANT+
  lines.push(
    `- antDisconnects (global ANT+ re-pairing events): ${count(activity.antDisconnects)}`,
  );
  for (const rx of activity.antRxFailures ?? []) {
    lines.push(
      `- antRxFailures: ${tidy(rx.label)}: failureRate ${rx.failureRate ?? "?"}% (${rx.samples} samples)`,
    );
  }
  lines.push(
    `- antFetTransferFails (trainer resistance message failures): ${count(activity.antFetTransferFails)}`,
  );

  // Bluetooth
  const ble: Activity["bleDisconnects"] = activity.bleDisconnects;
  lines.push(
    `- bleDisconnects: ${ble?.summary.errorDisconnects ?? 0} error, ${ble?.summary.deliberateDisconnects ?? 0} deliberate`,
  );
  const byDevice: Map<string, number> = new Map();
  for (const event of ble?.points ?? []) {
    if (!event.isDeliberate) {
      byDevice.set(event.deviceName, (byDevice.get(event.deviceName) ?? 0) + 1);
    }
  }
  if (byDevice.size) {
    lines.push(
      `- bleDisconnects by device: ${[...byDevice].map(([name, n]: [string, number]) => `${tidy(name)} ${n}`).join("; ")}`,
    );
  }
  lines.push(
    `- bleFtmsResends: ${count(activity.bleFtmsResends)}, bleFtmsTrainerResets: ${count(activity.bleFtmsTrainerResets)}`,
  );

  // Network
  const udpDisconnectSeconds: number[] = (
    activity.networkDisconnectsUdp?.points ?? []
  ).map((p: [number, number]) => p[1]);
  const longDisconnects: number[] = udpDisconnectSeconds.filter(
    (s: number) => s >= LONG_UDP_DISCONNECT_SECONDS,
  );
  lines.push(
    `- networkDisconnectsUdp: ${udpDisconnectSeconds.length}` +
      (udpDisconnectSeconds.length
        ? ` (${longDisconnects.length} lasting ${LONG_UDP_DISCONNECT_SECONDS}s or more, totalling ${longDisconnects.reduce((a: number, b: number) => a + b, 0)}s; longest ${Math.max(...udpDisconnectSeconds)}s)`
        : ""),
  );
  lines.push(
    `- networkTimeoutsUdp: ${count(activity.networkTimeoutsUdp)}, networkErrorsUdp: ${count(activity.networkErrorsUdp)} (${sumValues(activity.networkErrorsUdp)} errors), networkConnectionAttemptsUdp: ${count(activity.networkConnectionAttemptsUdp)}`,
  );
  lines.push(
    `- networkTimeoutsTcp: ${count(activity.networkTimeoutsTcp)}, networkDisconnectsTcp: ${count(activity.networkDisconnectsTcp)}, networkErrorsTcp: ${count(activity.networkErrorsTcp)}`,
  );
  const udp: Activity["networkMetricsUdp"] = activity.networkMetricsUdp;
  if (udp?.points?.length) {
    const rxErrors: number = Math.max(...udp.points.map((p: number[]) => p[2]));
    const txErrors: number = Math.max(...udp.points.map((p: number[]) => p[4]));
    lines.push(
      `- networkMetricsUdp: avgStc ${udp.avgStc} (server-to-client packets), avgCts ${udp.avgCts}, max rxerror ${rxErrors}, max txerror ${txErrors}`,
    );
  }
  lines.push(`- latencyTestFailures: ${count(activity.latencyTestFailures)}`);

  const ge: Activity["groupEventDetails"] = activity.groupEventDetails;
  if (ge) {
    lines.push(
      `- group event: ${tidy(ge.groupName)} ${tidy(ge.subgroupName)}${ge.isLateJoin ? ", late join" : ""}`,
    );
  }
  return lines;
}

/**
 * Turns a parsed report into a short plain-text summary of the figures the
 * rules in DIAGNOSTICS.txt are checked against. Field names match the rule
 * triggers. buildPrompt puts it into the text a rider pastes into a chatbot.
 *
 * The player ID and email address are left out. Device names are included as
 * logged, so they can contain a person's name (e.g. "Jane's Apple Watch").
 */
export function summarizeReport(report: Report): string {
  const { system, session } = report;

  // worldId 0 is the menu, not a ride
  const rides: Activity[] = report.activities.filter(
    (a: Activity) => a.worldId !== 0,
  );
  const shown: Activity[] = rides.slice(-MAX_ACTIVITIES);

  const lines: string[] = [
    "## System",
    `- platform: ${tidy(system.platformName)}`,
    `- cpu: ${tidy(system.cpuVendor)} ${tidy(system.cpuName)}`,
    `- gpu: ${tidy(system.gpuRenderer)}`,
    `- system.ram: ${tidy(system.ram)}`,
    `- system.resolution: ${system.resolution && system.resolution !== UNKNOWN ? `${system.resolution}p` : "unknown"}`,
    `- system.profile (graphics profile): ${tidy(system.profile)}`,
    "",
    "## Session",
    `- game version: ${tidy(session.gameVersion)}`,
    `- session length: ${minutes(session.durationInSeconds)}, loading time: ${tidy(session.loadingTime)}`,
    `- session.isVideoCaptureEnabled: ${session.isVideoCaptureEnabled ? "yes" : "no"}`,
    `- session.antDevices: ${deviceList(session.antDevices)}`,
    `- Bluetooth devices: ${deviceList(session.bleDevicesNative)}`,
    `- Bluetooth via Companion app: ${deviceList(session.bleDevicesCompanion)}`,
    `- Direct Connect / LAN devices: ${deviceList(session.bleDevicesLan)}`,
  ];
  if (session.zpDevices?.length) {
    lines.push(
      `- Zwift Protocol over network (Wi-Fi or ethernet) devices: ${deviceList(session.zpDevices)}`,
    );
  }

  if (!rides.length) {
    lines.push("", "No rides found in this log (only menus).");
  }
  if (rides.length > shown.length) {
    lines.push(
      "",
      `(${rides.length - shown.length} earlier activities omitted; showing the last ${shown.length}.)`,
    );
  }
  shown.forEach((activity: Activity, i: number) => {
    lines.push(...summarizeActivity(activity, i + 1));
  });

  return `${lines.join("\n")}\n`;
}
