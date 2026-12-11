import { MatchReturnType } from "../../types/matchTypes";

const CHANNEL_ID: string = "CHANNEL_ID";
const DEVICE_ID: string = "DEVICE_ID";

interface Extractor {
  expression: RegExp;
  matchIndex: number;
  returnType: MatchReturnType;
}

const ant: RegExp =
  /^\[[^\]]*\]\s+((\[ant\]|\[ant_important\]|ant|calibration).*|(.*\[ant\]))$/i;
const net: RegExp =
  /^\[[^\]]*\]\s+?(?:(?!INFO LEVEL|ERROR LEVEL|DISCONNECT ERROR|WARNING LEVEL).)*?\[?(info|warn|error|znet|connectionmanager)\]?\s?.*$/i;
const fps: RegExp = /^\[[^\]]*\]\s+?\[?[^:]*\]?\s*fps\s+?.*$/i;
const ftms: RegExp = /^\[[^\]]*\]\s+?\[?ftms\]?\s+?.*$/i;

const ble: RegExp =
  /^\[[^\]]*\](?!.*\b(?:unable)\b).*(\bble\b|\bbleDevice\b|\bble\s\(zc\)|\bble\s\(lan\)|\(ble\)|\[BLE\]).*$/i;
const startDateTimeFull: RegExp =
  /^\[[^\]]*\]\s+?log\s+?time:\s+?([\d:]*\s+?[\d-]*)$/i;
const startDateTime: RegExp =
  /^\[[^\]]*\]\s+?log\s+?time:\s+?([\d:]*)\s+?([\d-]*)$/i;
//const cpu: RegExp = /^\[[^\]]*\]\s+?cpu:\s*([\w\d]*)\s*(.*)$/i;
const cpu: RegExp =
  /^\[[^\]]*\]\s+?cpu:\s*([\d]{1,2}th\sgen\sintel\(r\)|[\w\d()]*)\s*(.*)$/i;
const openGl: RegExp = /^\[[^\]]*\]\s+?opengl\s(.*)\sinitialized$/i;
const openGlMajorMinor: RegExp =
  /^\[[^\]]*\]\s+?(?:opengl\s+)?opengl\s+?([^\s]*)\s+?([^\s]*)(.*)$/i;
const gameControllerLine: RegExp =
  /^\[[^\]]*\]\sINFO\sLEVEL:\sSTEERING\s:\s(.*)$/i;
const timestamp: RegExp = /^\[(\d*)\]/i;
const pairingScreen: RegExp = /^\[(\d*)\]\s+?pairingscreen\s+?ctor.*$/i;
const gpuVendor: RegExp = /^\[[^\]]*\]\s+?graphics\s+?vendor:\s+([\w]*).*$/i;
const gpuRenderer: RegExp = /^\[[^\]]*\]\s+?graphics\s+?renderer:\s+?([^<]*)$/i;
const ram: RegExp = /^\[[^\]]*\]\s+?ram:\s+([.\d\w]+)$/i;
const platform: RegExp = /^\[[^\]]*\]\s*device\s*:\s*(.*)$/i;
const vendor: RegExp = /^\[[^\]]*\]\s*\t*vendor\s*=\s*(.*)$/i;
const route: RegExp = /^\[[^\]]*\]\s+setting\s+route:\s+(.*)$/i;
const routeInEvent: RegExp =
  /^\[([^\]]*)\]\s+trying\s+to\s+setroute\(\)\s+in\s+an\s+event$/i;
const routeInDropInDialog: RegExp =
  /^\[([^\]]*)\]\s+select\s+route\s+in\s+dropin\s+dialog\s+constructor$/i;
const profile: RegExp =
  /^\[[^\]]*\]\s+?using\s+?([\w]*)\s+?graphics\s+?profile$/i;
const resolution: RegExp =
  /^\[[^\]]*\]\s+?changed\s+?resolution\s+?to\s+?\d*\sx\s(\d*).*$/i;
const shadowResolution: RegExp =
  /^\[[^\]]*\]\s+?changed\s+?shadow\s+?resolution\s+?to\s+?\d*\sx\s(\d*).*$/i;
const gameVersion: RegExp = /^\[[^\]]*\]\s+game\s+version\s*:\s*([0-9.]*).*$/i;
const launcherVersion: RegExp =
  /^\[[^\]]*\]\s+launcher\s+version\s*:\s*([0-9.]*)$/i;
const playerId: RegExp =
  /^\[[^\]]*\]\s*(?:netclient:)?\s*\[info\]\s+player\s+ID:\s+([0-9]*)$/i;
const emailAddress: RegExp = /^\[[^\]]*\]\s+?logged\s+?in\s+?user:\s+?(.*)$/i;
const fpsValue: RegExp = /^\[([^\]]*)\]\s+fps\s+([\d.]*)(.*)$/i;

//======================ANT
const rxFailValue: RegExp =
  /^\[([^\]]*)\]\s+?\[?ANT\s*:?\s*\]?\s*rx\s+?fail\s+?on\s+?channel\s+?CHANNEL_ID$/i;
const antFetTransferFailed: RegExp =
  /^\[([^\]]*)\]\s+?\[?ANT\s*:?\s*\]?\s*transfer\s+?failed.*$/i;
const antDevice: RegExp =
  /^\[([^\]]*)\]\s+?(?:\[?ANT\]?|\[?ANT_IMPORTANT\]?)\s*:?\s*pairing\s+?deviceid\s(\d*)\s+?to\s+?channel\s+?CHANNEL_ID.*$/i;
const antDevicePairing: RegExp =
  /^\[[^\]]*\]\s+?(\[?ANT\]?|\[?ANT_IMPORTANT\]?)\s*:?\s*pairing\s+?deviceid\s\d*\s+?to\s+?channel\s+?\d.*$/i;
const antDeviceModel: RegExp =
  /^\[[^\]]*\]\s+?\[?ANT\s*:?\s*\]?\s*did\s+?\d*\s+?mfg.*$/i;
const antDeviceSelected: RegExp =
  /^\[[^\]]*\]\s+?((?:(?!non-selected).)*):\s+(.+?)\s+DEVICE_ID\s+\(0x[0-9A-F]*\)\s+\[ANT\]\s*$/i;
const antSearches: RegExp =
  /^\[([^\]]*)\]\s+?\[?ANT\s*:?\s*\]?\s*(goto\ssearch.|tx\s+?power\s+?id)\s*$/i;
const antStartTimestamp: RegExp =
  /^\[([^\]]*)\]\s+?\[?ANT\s*:?\s*\]?\s*channel opened.*$/i;
const antEndTimestamp: RegExp =
  /^\[([^\]]*)\]\s+?\[?ANT\s*:?\s*\]?\s*shutdown.*$/i;
const antDeviceMakeAndModel: RegExp =
  /\s+?did\s+?(\d*)\s+?mfg\s+?(\d*)\s+?model\s+?(\d*)$/i;
//=========================

const networkDisconnectsTCP: RegExp =
  /^\[([^\]]*)\]\s*(?:netclient:)?\s*\[info\]\s+tcp\s+disconnected.*$/i;
const networkUdpConnectionAttempt: RegExp =
  /^\[([^\]]*)\]\s*(?:netclient:)?\s*\[info\]\s?connecting\s+to\s+udp.*$/i;
const networkMetricsUDP: RegExp =
  /^\[([^\]]*)\]\s+(?:netclient:)?\s*\[info\]\s+udp\s+metrics\s+(\{.*\})$/i;
const networkTimeoutsUDP: RegExp =
  /^\[([^\]]*)\]\s*(?:netclient:)?\s+\[warn\]\s+udp\s+connection\s+timeout.*$/i;
const networkTimeoutsTCP: RegExp =
  /^\[([^\]]*)\]\s*(?:netclient:)?\s+\[warn\]\s+tcp\s+connection\s+timed\s+out.*$/i;
const networkErrorsCtS: RegExp =
  /^\[([^\]]*)\]\s*(?:netclient:)?\s*\[error\]\s+failed\s+to\s+send\s+udp\s+cts:.*$/i;
const networkErrorsCurl: RegExp =
  /^\[([^\]]*)\]\s*(?:netclient:)?\s*\[error\]\s+curl\s+error.*$/i;
const networkErrorsZnet: RegExp =
  /^\[([^\]]*)\]\s*(?:netclient:)?\s*\[znet\]\s+unsuccessful\s+network\s+call.*$/i;

const networkErrorsConnectionManager: RegExp =
  /^\[([^\]]*)\]*\s*connectionmanager:\s+the\s+server\s+connection\s+has\s+been\s+disconnected\s+for\s+(\d+)\s+seconds$/i;
const worldClockOffset: RegExp =
  /^\[([^\]]*)\]\s*(?:netclient:)?\s*\[info\]\s+?world\s+?clock\s+?offset\s+?updated\s+?from\s+?([+\-0-9ms]*)\s+?to\s+?([+\-0-9ms]*)\s+?\(([+\-0-9]*)ms\)$/i;
const latencyThresholdTest: RegExp =
  /^\[([^\]]*)\]\s*(?:netclient:)?\s*\[info\]\s+?failed\s+?one\s+?leg\s+?latency\s+?threshold\s+?test.\s+?(\[.*\])$/i;

const levelLoad: RegExp =
  /^\[([^\]]*)\]\s+?game_loadlevel\(\)\s+?worldid\s+?=\s+?(\d*)$/i;
const gfxVendorMatch: RegExp =
  /^\[[^\]]*\]\s+?gfx:\s+?found\s+?a\s+?vendor\/model\s+?match\s+?for\s+?(.*)$/i;
const bleDisconnects: RegExp =
  /^\[([^\]]*)\]\s+\[?ble\s*:?\s*\]?\s*(sending\s+device\s*-\s*ble\s+disconnect\s+error\s*\[[^\]]*\]|ucs:\s*disconnected\s+.*).*$/i;

// BLE disconnect patterns with device names - added for enhanced disconnect tracking
const bleDisconnectError: RegExp =
  /^\[([^\]]*)\]\s+\[?ble\s*:?\s*\]?\s*sending\s+device\s*-\s*ble\s+disconnect\s+error\s*\[[^\]]*\]\s+(.+?)\s*$/i;
const bleDeviceConnectionStatus: RegExp =
  /^\[([^\]]*)\]\s+\[?ble\s*:?\s*\]?\s*device:\s*"([^"]+)"\s+has\s+new\s+connection\s+status:\s*disconnected/i;
const bleUnpairAllDevices: RegExp =
  /^\[([^\]]*)\]\s+\[?ble\s*:?\s*\]?\s*unpairallpaireddevices/i;
const bleUcsDisconnected: RegExp =
  /^\[([^\]]*)\]\s+\[?ble\s*:?\s*\]?\s*ucs:\s*disconnected.*$/i;

const bleDeviceSelectedNative: RegExp =
  /^\[([^\]]*)\]\s+((?:(?!non-selected).)*):\s+(.+?)\s+\(0x[0-9A-F]*\)\s+\[ble\]$/i;
const bleDeviceSelectedCompanionApp: RegExp =
  /^\[([^\]]*)\]\s+((?:(?!non-selected).)*):\s+(.+?)\s+\(0x[0-9A-F]*\)\s+\[ble\s\(zc\)\]$/i;
const bleDeviceSelectedLan: RegExp =
  /^\[([^\]]*)\]\s+((?:(?!non-selected).)*):\s+(.+?)\s+\(0x[0-9A-F]*\)\s+\[ble\s\(lan\)\]$/i;
const bleFtmsResends: RegExp =
  /^\[([^\]]*)\]\s+?\[ftms\]\s+resending\s+last\s+request.*$/i;
const bleFtmsTrainerResets: RegExp =
  /^\[([^\]]*)\]\s+?\[ftms\].*resetting\s+trainer.*$/i;

// new additions December 1st 2023
const groupEvent: RegExp =
  /^\[([^\]]*)\]\s+?\[?[^:]*\]?\s*GroupEvents:\sStarted\sevent\sfor\sgroup\s"([^"]+)",\ssubgroup\s"([^"]+)",\sstart\stime\s([0-9/]+\s[0-9:]+\s[APM]+)/i;
const rubberBanding: RegExp =
  /^\[([^\]]*)\]\s+?\[?[^:]*\]?\s*GroupEvent\s\|\sRubberbanding\s(v\d+)\s(ON|OFF)$/i;
const videoCapture: RegExp =
  /^\[([^\]]*)\]\s+?\[?[^:]*\]?\s*VIDEO_CAPTURE\s:\s(enabled).*$/i;
const groupEventLateJoin: RegExp =
  /^\[([^\]]*)\]\s+?\[?[^:]*\]?\s*GroupEvents:\slate-join:\sfound\sviable\starget$/i;
const steeringAvailable: RegExp =
  /^\[([^\]]*)\]\s+?\[?[^:]*\]?\s*\[?INFO\]?\s*LEVEL:\sSTEERING\s:\sSetting\sSteering\sAvailable:\s(TRUE|FALSE)$/i;
const brakingAvailable: RegExp =
  /^\[([^\]]*)\]\s+?\[?[^:]*\]?\s*\[?INFO\]?\s*LEVEL:\sSTEERING\s:\sSetting\sBraking\sAvailable:\s(TRUE|FALSE)$/i;

// companion app addition February 2024
const companionAppConnectionAttempts: RegExp =
  /^\[([^\]]*)\]\s+?\[?[^:]*\]?\s*\[?INFO\]?\s+?auxiliary\s+?controller\s+?attempting\s+?to\s+?connect\s+?to\s+?phone.*$/i;

// ZP-over-IP patterns addition
const zpProtocolLine: RegExp = /^\[([^\]]*)\]\s+?\[ZwiftProtocol\]\s+(.*)$/i;
const zpBleConfig: RegExp =
  /^\[([^\]]*)\]\s+?\[BLE\]\s+Device\s+use\s+(\d+)\s+for\s+"([^"]+)"\s+configured\s+for\s+Zwift\s+Protocol.*$/i;
const zpDeviceInfo: RegExp =
  /^\[([^\]]*)\]\s+?\[ZwiftProtocol\]\s+.*Device\s+([^:]+):\s+.*version\s+([^\s,]+).*$/i;
const zpTimeout: RegExp =
  /^\[([^\]]*)\]\s+?\[ZwiftProtocol\]\s+.*timeout.*device\s+([^:\s]+).*$/i;
const zpSyncFailure: RegExp =
  /^\[([^\]]*)\]\s+?\[ZwiftProtocol\]\s+.*sync.*fail.*device\s+([^:\s]+).*$/i;
const zpDecryptionError: RegExp =
  /^\[([^\]]*)\]\s+?\[ZwiftProtocol\]\s+.*decryption.*error.*device\s+([^:\s]+).*$/i;
const zpStatusFailure: RegExp =
  /^\[([^\]]*)\]\s+?\[ZwiftProtocol\]\s+.*status.*fail.*device\s+([^:\s]+).*$/i;
const zpStateChange: RegExp =
  /^\[([^\]]*)\]\s+?\[ZwiftProtocol\]\s+.*state.*change.*device\s+([^:\s]+).*from\s+([^\s]+)\s+to\s+([^\s]+).*$/i;
const zpDeviceAssignment: RegExp =
  /^\[([^\]]*)\]\s+([^:]+):\s+([^(]+)\s+\(([^)]+)\)\s+\[ZP_OVER_IP\]$/i;

class Expressions {
  public static startDateTime: Extractor = {
    expression: startDateTimeFull,
    matchIndex: 1,
    returnType: MatchReturnType.STRING,
  };

  public static startTime: Extractor = {
    expression: startDateTime,
    matchIndex: 1,
    returnType: MatchReturnType.STRING,
  };

  public static startDate: Extractor = {
    expression: startDateTime,
    matchIndex: 2,
    returnType: MatchReturnType.STRING,
  };

  public static timestamp: Extractor = {
    expression: timestamp,
    matchIndex: 1,
    returnType: MatchReturnType.NUMBER,
  };

  public static pairingScreen: Extractor = {
    expression: pairingScreen,
    matchIndex: 1,
    returnType: MatchReturnType.NUMBER,
  };

  public static cpuVendor: Extractor = {
    expression: cpu,
    matchIndex: 1,
    returnType: MatchReturnType.STRING,
  };

  public static cpuVendorAlt: Extractor = {
    expression: vendor,
    matchIndex: 1,
    returnType: MatchReturnType.STRING,
  };

  public static cpuName: Extractor = {
    expression: cpu,
    matchIndex: 2,
    returnType: MatchReturnType.STRING,
  };

  public static gpuVendor: Extractor = {
    expression: gpuVendor,
    matchIndex: 1,
    returnType: MatchReturnType.STRING,
  };

  public static gpuRenderer: Extractor = {
    expression: gpuRenderer,
    matchIndex: 1,
    returnType: MatchReturnType.STRING,
  };

  public static openGl: Extractor = {
    expression: openGl,
    matchIndex: 1,
    returnType: MatchReturnType.STRING,
  };

  public static openGlMajor: Extractor = {
    expression: openGlMajorMinor,
    matchIndex: 1,
    returnType: MatchReturnType.STRING,
  };

  public static openGlMinor: Extractor = {
    expression: openGlMajorMinor,
    matchIndex: 2,
    returnType: MatchReturnType.STRING,
  };

  public static ram: Extractor = {
    expression: ram,
    matchIndex: 1,
    returnType: MatchReturnType.STRING,
  };

  public static platform: Extractor = {
    expression: platform,
    matchIndex: 1,
    returnType: MatchReturnType.STRING,
  };

  public static profile: Extractor = {
    expression: profile,
    matchIndex: 1,
    returnType: MatchReturnType.STRING,
  };

  public static resolution: Extractor = {
    expression: resolution,
    matchIndex: 1,
    returnType: MatchReturnType.STRING,
  };

  public static shadowResolution: Extractor = {
    expression: shadowResolution,
    matchIndex: 1,
    returnType: MatchReturnType.STRING,
  };

  public static gameVersion: Extractor = {
    expression: gameVersion,
    matchIndex: 1,
    returnType: MatchReturnType.STRING,
  };

  public static launcherVersion: Extractor = {
    expression: launcherVersion,
    matchIndex: 1,
    returnType: MatchReturnType.STRING,
  };

  public static playerId: Extractor = {
    expression: playerId,
    matchIndex: 1,
    returnType: MatchReturnType.STRING,
  };

  public static emailAddress: Extractor = {
    expression: emailAddress,
    matchIndex: 1,
    returnType: MatchReturnType.STRING,
  };

  public static antDevicePairing: Extractor = {
    expression: antDevicePairing,
    matchIndex: 0,
    returnType: MatchReturnType.STRING,
  };

  public static antDeviceModel: Extractor = {
    expression: antDeviceModel,
    matchIndex: 0,
    returnType: MatchReturnType.STRING,
  };

  public static antLine: Extractor = {
    expression: ant,
    matchIndex: 0,
    returnType: MatchReturnType.STRING,
  };

  public static fpsLine: Extractor = {
    expression: fps,
    matchIndex: 0,
    returnType: MatchReturnType.STRING,
  };

  public static ftmsLine: Extractor = {
    expression: ftms,
    matchIndex: 0,
    returnType: MatchReturnType.STRING,
  };

  public static netLine: Extractor = {
    expression: net,
    matchIndex: 0,
    returnType: MatchReturnType.STRING,
  };

  public static bleLine: Extractor = {
    expression: ble,
    matchIndex: 0,
    returnType: MatchReturnType.STRING,
  };

  // public static groupEventsLine: Extractor = {
  //   expression: groupEventsLine,
  //   matchIndex: 0,
  //   returnType: MatchReturnType.STRING
  // };

  public static gameControllerLine: Extractor = {
    expression: gameControllerLine,
    matchIndex: 0,
    returnType: MatchReturnType.STRING,
  };

  public static fpsValue: Extractor = {
    expression: fpsValue,
    matchIndex: 2,
    returnType: MatchReturnType.STRING,
  };

  public static rxFailValue: Extractor = {
    expression: rxFailValue,
    matchIndex: 2,
    returnType: MatchReturnType.STRING,
  };

  public static antDevice: Extractor = {
    expression: antDevice,
    matchIndex: 1,
    returnType: MatchReturnType.NUMBER,
  };

  public static antDeviceSelected: Extractor = {
    expression: antDeviceSelected,
    matchIndex: 3,
    returnType: MatchReturnType.STRING,
  };

  public static antSearches: Extractor = {
    expression: antSearches,
    matchIndex: 1,
    returnType: MatchReturnType.STRING,
  };

  public static antFetTransferFails: Extractor = {
    expression: antFetTransferFailed,
    matchIndex: 1,
    returnType: MatchReturnType.STRING,
  };

  public static antStartTimestamp: Extractor = {
    expression: antStartTimestamp,
    matchIndex: 1,
    returnType: MatchReturnType.NUMBER,
  };

  public static antEndTimestamp: Extractor = {
    expression: antEndTimestamp,
    matchIndex: 1,
    returnType: MatchReturnType.NUMBER,
  };

  public static routeInEvent: Extractor = {
    expression: routeInEvent,
    matchIndex: 1,
    returnType: MatchReturnType.NUMBER,
  };

  public static routeInDropInDialog: Extractor = {
    expression: routeInDropInDialog,
    matchIndex: 1,
    returnType: MatchReturnType.NUMBER,
  };

  public static route: Extractor = {
    expression: route,
    matchIndex: 1,
    returnType: MatchReturnType.STRING,
  };

  public static networkDisconnectsTCP: Extractor = {
    expression: networkDisconnectsTCP,
    matchIndex: 1,
    returnType: MatchReturnType.STRING,
  };

  public static networkUdpConnectionAttempt: Extractor = {
    expression: networkUdpConnectionAttempt,
    matchIndex: 1,
    returnType: MatchReturnType.STRING,
  };

  public static networkErrorsConnectionManager: Extractor = {
    expression: networkErrorsConnectionManager,
    matchIndex: 2,
    returnType: MatchReturnType.NUMBER,
  };

  public static networkMetricsUDP: Extractor = {
    expression: networkMetricsUDP,
    matchIndex: -1,
    returnType: MatchReturnType.STRING,
  };

  public static networkTimeoutsUDP: Extractor = {
    expression: networkTimeoutsUDP,
    matchIndex: 1,
    returnType: MatchReturnType.STRING,
  };

  public static networkTimeoutsTCP: Extractor = {
    expression: networkTimeoutsTCP,
    matchIndex: 1,
    returnType: MatchReturnType.STRING,
  };

  public static networkErrorsCtS: Extractor = {
    expression: networkErrorsCtS,
    matchIndex: 1,
    returnType: MatchReturnType.STRING,
  };

  public static networkErrorsCurl: Extractor = {
    expression: networkErrorsCurl,
    matchIndex: 1,
    returnType: MatchReturnType.STRING,
  };

  public static networkErrorsZnet: Extractor = {
    expression: networkErrorsZnet,
    matchIndex: 1,
    returnType: MatchReturnType.STRING,
  };

  public static antDeviceMakeAndModel: Extractor = {
    expression: antDeviceMakeAndModel,
    matchIndex: -1,
    returnType: MatchReturnType.STRING,
  };

  public static levelLoad: Extractor = {
    expression: levelLoad,
    matchIndex: -1,
    returnType: MatchReturnType.STRING,
  };

  public static gfxVendorMatch: Extractor = {
    expression: gfxVendorMatch,
    matchIndex: 1,
    returnType: MatchReturnType.STRING,
  };

  public static worldClockOffset: Extractor = {
    expression: worldClockOffset,
    matchIndex: 4,
    returnType: MatchReturnType.STRING,
  };

  public static bleDisconnects: Extractor = {
    expression: bleDisconnects,
    matchIndex: 1,
    returnType: MatchReturnType.STRING,
  };

  public static bleDisconnectError: Extractor = {
    expression: bleDisconnectError,
    matchIndex: -1,
    returnType: MatchReturnType.STRING,
  };

  public static bleDeviceConnectionStatus: Extractor = {
    expression: bleDeviceConnectionStatus,
    matchIndex: -1,
    returnType: MatchReturnType.STRING,
  };

  public static bleUnpairAllDevices: Extractor = {
    expression: bleUnpairAllDevices,
    matchIndex: 1,
    returnType: MatchReturnType.NUMBER,
  };

  public static bleUcsDisconnected: Extractor = {
    expression: bleUcsDisconnected,
    matchIndex: 1,
    returnType: MatchReturnType.NUMBER,
  };

  public static bleDeviceSelectedNative: Extractor = {
    expression: bleDeviceSelectedNative,
    matchIndex: -1,
    returnType: MatchReturnType.STRING,
  };

  public static bleDeviceSelectedCompanionApp: Extractor = {
    expression: bleDeviceSelectedCompanionApp,
    matchIndex: -1,
    returnType: MatchReturnType.STRING,
  };

  public static bleDeviceSelectedLan: Extractor = {
    expression: bleDeviceSelectedLan,
    matchIndex: -1,
    returnType: MatchReturnType.STRING,
  };

  public static bleFtmsResends: Extractor = {
    expression: bleFtmsResends,
    matchIndex: 1,
    returnType: MatchReturnType.STRING,
  };

  public static bleFtmsTrainerResets: Extractor = {
    expression: bleFtmsTrainerResets,
    matchIndex: 1,
    returnType: MatchReturnType.STRING,
  };

  public static latencyThresholdTest: Extractor = {
    expression: latencyThresholdTest,
    matchIndex: -1,
    returnType: MatchReturnType.STRING,
  };

  public static groupEvent: Extractor = {
    expression: groupEvent,
    matchIndex: 0, // 0 if you want to capture all groups, or specify the index for specific group
    returnType: MatchReturnType.STRING,
  };

  public static videoCapture: Extractor = {
    expression: videoCapture,
    matchIndex: 2,
    returnType: MatchReturnType.STRING,
  };

  public static rubberBanding: Extractor = {
    expression: rubberBanding,
    matchIndex: 3,
    returnType: MatchReturnType.STRING,
  };

  public static groupEventLateJoin: Extractor = {
    expression: groupEventLateJoin,
    matchIndex: 0, // 0 if you want to capture all groups, or specify the index for specific group
    returnType: MatchReturnType.STRING,
  };

  public static steeringAvailable: Extractor = {
    expression: steeringAvailable,
    matchIndex: 2, // 2nd group captures TRUE or FALSE
    returnType: MatchReturnType.STRING,
  };

  public static brakingAvailable: Extractor = {
    expression: brakingAvailable,
    matchIndex: 2, // 2nd group captures TRUE or FALSE
    returnType: MatchReturnType.STRING,
  };

  public static companionAppConnectionAttempts: Extractor = {
    expression: companionAppConnectionAttempts,
    matchIndex: 1,
    returnType: MatchReturnType.STRING,
  };

  public static zpProtocolLine: Extractor = {
    expression: zpProtocolLine,
    matchIndex: 0,
    returnType: MatchReturnType.STRING,
  };

  public static zpBleConfig: Extractor = {
    expression: zpBleConfig,
    matchIndex: -1,
    returnType: MatchReturnType.STRING,
  };

  public static zpDeviceInfo: Extractor = {
    expression: zpDeviceInfo,
    matchIndex: -1,
    returnType: MatchReturnType.STRING,
  };

  public static zpTimeout: Extractor = {
    expression: zpTimeout,
    matchIndex: -1,
    returnType: MatchReturnType.STRING,
  };

  public static zpSyncFailure: Extractor = {
    expression: zpSyncFailure,
    matchIndex: -1,
    returnType: MatchReturnType.STRING,
  };

  public static zpDecryptionError: Extractor = {
    expression: zpDecryptionError,
    matchIndex: -1,
    returnType: MatchReturnType.STRING,
  };

  public static zpStatusFailure: Extractor = {
    expression: zpStatusFailure,
    matchIndex: -1,
    returnType: MatchReturnType.STRING,
  };

  public static zpStateChange: Extractor = {
    expression: zpStateChange,
    matchIndex: -1,
    returnType: MatchReturnType.STRING,
  };

  public static zpDeviceAssignment: Extractor = {
    expression: zpDeviceAssignment,
    matchIndex: -1,
    returnType: MatchReturnType.STRING,
  };
}

export { Expressions, Extractor, DEVICE_ID, CHANNEL_ID };
