// src/functions/format/zeroPad.ts
function zeroPad(timeOfDay) {
  const tokens = timeOfDay.split(":");
  const hour = parseInt(tokens[0], 10);
  if (hour <= 9) {
    return `0${hour}:${tokens[1]}:${tokens[2]}`;
  }
  return timeOfDay;
}

// src/functions/format/toArray.ts
function toArray(str) {
  return str.trim().split("\n");
}

// src/functions/extractor/expressions.ts
var CHANNEL_ID = "CHANNEL_ID";
var DEVICE_ID = "DEVICE_ID";
var ant = /^\[[^\]]*\]\s+((\[ant\]|\[ant_important\]|ant|calibration).*|(.*\[ant\]))$/i;
var net = /^\[[^\]]*\]\s+?(?:(?!INFO LEVEL|ERROR LEVEL|DISCONNECT ERROR|WARNING LEVEL).)*?\[?(info|warn|error|znet|connectionmanager)\]?\s?.*$/i;
var fps = /^\[[^\]]*\]\s+?\[?[^:]*\]?\s*fps\s+?.*$/i;
var ftms = /^\[[^\]]*\]\s+?\[?ftms\]?\s+?.*$/i;
var ble = /^\[[^\]]*\](?!.*\b(?:unable)\b).*(\bble\b|\bbleDevice\b|\bble\s\(zc\)|\bble\s\(lan\)|\(ble\)|\[BLE\]).*$/i;
var startDateTimeFull = /^\[[^\]]*\]\s+?log\s+?time:\s+?([\d:]*\s+?[\d-]*)$/i;
var startDateTime = /^\[[^\]]*\]\s+?log\s+?time:\s+?([\d:]*)\s+?([\d-]*)$/i;
var cpu = /^\[[^\]]*\]\s+?cpu:\s*([\d]{1,2}th\sgen\sintel\(r\)|[\w\d()]*)\s*(.*)$/i;
var openGl = /^\[[^\]]*\]\s+?opengl\s(.*)\sinitialized$/i;
var openGlMajorMinor = /^\[[^\]]*\]\s+?(?:opengl\s+)?opengl\s+?([^\s]*)\s+?([^\s]*)(.*)$/i;
var gameControllerLine = /^\[[^\]]*\]\sINFO\sLEVEL:\sSTEERING\s:\s(.*)$/i;
var timestamp = /^\[(\d*)\]/i;
var pairingScreen = /^\[(\d*)\]\s+?pairingscreen\s+?ctor.*$/i;
var gpuVendor = /^\[[^\]]*\]\s+?graphics\s+?vendor:\s+([\w]*).*$/i;
var gpuRenderer = /^\[[^\]]*\]\s+?graphics\s+?renderer:\s+?([^<]*)$/i;
var ram = /^\[[^\]]*\]\s+?ram:\s+([.\d\w]+)$/i;
var platform = /^\[[^\]]*\]\s*device\s*:\s*(.*)$/i;
var vendor = /^\[[^\]]*\]\s*\t*vendor\s*=\s*(.*)$/i;
var route = /^\[[^\]]*\]\s+setting\s+route:\s+(.*)$/i;
var routeInEvent = /^\[([^\]]*)\]\s+trying\s+to\s+setroute\(\)\s+in\s+an\s+event$/i;
var routeInDropInDialog = /^\[([^\]]*)\]\s+select\s+route\s+in\s+dropin\s+dialog\s+constructor$/i;
var profile = /^\[[^\]]*\]\s+?using\s+?([\w]*)\s+?graphics\s+?profile$/i;
var resolution = /^\[[^\]]*\]\s+?changed\s+?resolution\s+?to\s+?\d*\sx\s(\d*).*$/i;
var shadowResolution = /^\[[^\]]*\]\s+?changed\s+?shadow\s+?resolution\s+?to\s+?\d*\sx\s(\d*).*$/i;
var gameVersion = /^\[[^\]]*\]\s+game\s+version\s*:\s*([0-9.]*).*$/i;
var launcherVersion = /^\[[^\]]*\]\s+launcher\s+version\s*:\s*([0-9.]*)$/i;
var playerId = /^\[[^\]]*\]\s*(?:netclient:)?\s*\[info\]\s+player\s+ID:\s+([0-9]*)$/i;
var emailAddress = /^\[[^\]]*\]\s+?logged\s+?in\s+?user:\s+?(.*)$/i;
var fpsValue = /^\[([^\]]*)\]\s+fps\s+([\d.]*)(.*)$/i;
var rxFailValue = /^\[([^\]]*)\]\s+?\[?ANT\s*:?\s*\]?\s*rx\s+?fail\s+?on\s+?channel\s+?CHANNEL_ID$/i;
var antFetTransferFailed = /^\[([^\]]*)\]\s+?\[?ANT\s*:?\s*\]?\s*transfer\s+?failed.*$/i;
var antDevice = /^\[([^\]]*)\]\s+?(?:\[?ANT\]?|\[?ANT_IMPORTANT\]?)\s*:?\s*pairing\s+?deviceid\s(\d*)\s+?to\s+?channel\s+?CHANNEL_ID.*$/i;
var antDevicePairing = /^\[[^\]]*\]\s+?(\[?ANT\]?|\[?ANT_IMPORTANT\]?)\s*:?\s*pairing\s+?deviceid\s\d*\s+?to\s+?channel\s+?\d.*$/i;
var antDeviceModel = /^\[[^\]]*\]\s+?\[?ANT\s*:?\s*\]?\s*did\s+?\d*\s+?mfg.*$/i;
var antDeviceSelected = /^\[[^\]]*\]\s+?((?:(?!non-selected).)*):\s+(.+?)\s+DEVICE_ID\s+\(0x[0-9A-F]*\)\s+\[ANT\]\s*$/i;
var antSearches = /^\[([^\]]*)\]\s+?\[?ANT\s*:?\s*\]?\s*(goto\ssearch.|tx\s+?power\s+?id)\s*$/i;
var antStartTimestamp = /^\[([^\]]*)\]\s+?\[?ANT\s*:?\s*\]?\s*channel opened.*$/i;
var antEndTimestamp = /^\[([^\]]*)\]\s+?\[?ANT\s*:?\s*\]?\s*shutdown.*$/i;
var antDeviceMakeAndModel = /\s+?did\s+?(\d*)\s+?mfg\s+?(\d*)\s+?model\s+?(\d*)$/i;
var networkDisconnectsTCP = /^\[([^\]]*)\]\s*(?:netclient:)?\s*\[info\]\s+tcp\s+disconnected.*$/i;
var networkUdpConnectionAttempt = /^\[([^\]]*)\]\s*(?:netclient:)?\s*\[info\]\s?connecting\s+to\s+udp.*$/i;
var networkMetricsUDP = /^\[([^\]]*)\]\s+(?:netclient:)?\s*\[info\]\s+udp\s+metrics\s+(\{.*\})$/i;
var networkTimeoutsUDP = /^\[([^\]]*)\]\s*(?:netclient:)?\s+\[warn\]\s+udp\s+connection\s+timeout.*$/i;
var networkTimeoutsTCP = /^\[([^\]]*)\]\s*(?:netclient:)?\s+\[warn\]\s+tcp\s+connection\s+timed\s+out.*$/i;
var networkErrorsCtS = /^\[([^\]]*)\]\s*(?:netclient:)?\s*\[error\]\s+failed\s+to\s+send\s+udp\s+cts:.*$/i;
var networkErrorsCurl = /^\[([^\]]*)\]\s*(?:netclient:)?\s*\[error\]\s+curl\s+error.*$/i;
var networkErrorsZnet = /^\[([^\]]*)\]\s*(?:netclient:)?\s*\[znet\]\s+unsuccessful\s+network\s+call.*$/i;
var networkErrorsConnectionManager = /^\[([^\]]*)\]*\s*connectionmanager:\s+the\s+server\s+connection\s+has\s+been\s+disconnected\s+for\s+(\d+)\s+seconds$/i;
var worldClockOffset = /^\[([^\]]*)\]\s*(?:netclient:)?\s*\[info\]\s+?world\s+?clock\s+?offset\s+?updated\s+?from\s+?([+\-0-9ms]*)\s+?to\s+?([+\-0-9ms]*)\s+?\(([+\-0-9]*)ms\)$/i;
var latencyThresholdTest = /^\[([^\]]*)\]\s*(?:netclient:)?\s*\[info\]\s+?failed\s+?one\s+?leg\s+?latency\s+?threshold\s+?test.\s+?(\[.*\])$/i;
var levelLoad = /^\[([^\]]*)\]\s+?game_loadlevel\(\)\s+?worldid\s+?=\s+?(\d*)$/i;
var gfxVendorMatch = /^\[[^\]]*\]\s+?gfx:\s+?found\s+?a\s+?vendor\/model\s+?match\s+?for\s+?(.*)$/i;
var bleDisconnects = /^\[([^\]]*)\]\s+\[?ble\s*:?\s*\]?\s*(sending\s+device\s*-\s*ble\s+disconnect\s+error\s*\[[^\]]*\]|ucs:\s*disconnected\s+.*).*$/i;
var bleDisconnectError = /^\[([^\]]*)\]\s+\[?ble\s*:?\s*\]?\s*sending\s+device\s*-\s*ble\s+disconnect\s+error\s*\[[^\]]*\]\s+(.+?)\s*$/i;
var bleDeviceConnectionStatus = /^\[([^\]]*)\]\s+\[?ble\s*:?\s*\]?\s*device:\s*"([^"]+)"\s+has\s+new\s+connection\s+status:\s*disconnected/i;
var bleUnpairAllDevices = /^\[([^\]]*)\]\s+\[?ble\s*:?\s*\]?\s*unpairallpaireddevices/i;
var bleUcsDisconnected = /^\[([^\]]*)\]\s+\[?ble\s*:?\s*\]?\s*ucs:\s*disconnected.*$/i;
var bleDeviceSelectedNative = /^\[([^\]]*)\]\s+((?:(?!non-selected).)*):\s+(.+?)\s+\(0x[0-9A-F]*\)\s+\[ble\]$/i;
var bleDeviceSelectedCompanionApp = /^\[([^\]]*)\]\s+((?:(?!non-selected).)*):\s+(.+?)\s+\(0x[0-9A-F]*\)\s+\[ble\s\(zc\)\]$/i;
var bleDeviceSelectedLan = /^\[([^\]]*)\]\s+((?:(?!non-selected).)*):\s+(.+?)\s+\(0x[0-9A-F]*\)\s+\[ble\s\(lan\)\]$/i;
var bleFtmsResends = /^\[([^\]]*)\]\s+?\[ftms\]\s+resending\s+last\s+request.*$/i;
var bleFtmsTrainerResets = /^\[([^\]]*)\]\s+?\[ftms\].*resetting\s+trainer.*$/i;
var groupEvent = /^\[([^\]]*)\]\s+?\[?[^:]*\]?\s*GroupEvents:\sStarted\sevent\sfor\sgroup\s"([^"]+)",\ssubgroup\s"([^"]+)",\sstart\stime\s([0-9/]+\s[0-9:]+\s[APM]+)/i;
var rubberBanding = /^\[([^\]]*)\]\s+?\[?[^:]*\]?\s*GroupEvent\s\|\sRubberbanding\s(v\d+)\s(ON|OFF)$/i;
var videoCapture = /^\[([^\]]*)\]\s+?\[?[^:]*\]?\s*VIDEO_CAPTURE\s:\s(enabled).*$/i;
var groupEventLateJoin = /^\[([^\]]*)\]\s+?\[?[^:]*\]?\s*GroupEvents:\slate-join:\sfound\sviable\starget$/i;
var steeringAvailable = /^\[([^\]]*)\]\s+?\[?[^:]*\]?\s*\[?INFO\]?\s*LEVEL:\sSTEERING\s:\sSetting\sSteering\sAvailable:\s(TRUE|FALSE)$/i;
var brakingAvailable = /^\[([^\]]*)\]\s+?\[?[^:]*\]?\s*\[?INFO\]?\s*LEVEL:\sSTEERING\s:\sSetting\sBraking\sAvailable:\s(TRUE|FALSE)$/i;
var companionAppConnectionAttempts = /^\[([^\]]*)\]\s+?\[?[^:]*\]?\s*\[?INFO\]?\s+?auxiliary\s+?controller\s+?attempting\s+?to\s+?connect\s+?to\s+?phone.*$/i;
var zpProtocolLine = /^\[([^\]]*)\]\s+?\[ZwiftProtocol\]\s+(.*)$/i;
var zpBleConfig = /^\[([^\]]*)\]\s+?\[BLE\]\s+Device\s+use\s+(\d+)\s+for\s+"([^"]+)"\s+configured\s+for\s+Zwift\s+Protocol.*$/i;
var zpDeviceInfo = /^\[([^\]]*)\]\s+?\[ZwiftProtocol\]\s+.*Device\s+([^:]+):\s+.*version\s+([^\s,]+).*$/i;
var zpTimeout = /^\[([^\]]*)\]\s+?\[ZwiftProtocol\]\s+.*timeout.*device\s+([^:\s]+).*$/i;
var zpSyncFailure = /^\[([^\]]*)\]\s+?\[ZwiftProtocol\]\s+.*sync.*fail.*device\s+([^:\s]+).*$/i;
var zpDecryptionError = /^\[([^\]]*)\]\s+?\[ZwiftProtocol\]\s+.*decryption.*error.*device\s+([^:\s]+).*$/i;
var zpStatusFailure = /^\[([^\]]*)\]\s+?\[ZwiftProtocol\]\s+.*status.*fail.*device\s+([^:\s]+).*$/i;
var zpStateChange = /^\[([^\]]*)\]\s+?\[ZwiftProtocol\]\s+.*state.*change.*device\s+([^:\s]+).*from\s+([^\s]+)\s+to\s+([^\s]+).*$/i;
var zpDeviceAssignment = /^\[([^\]]*)\]\s+([^:]+):\s+([^(]+)\s+\(([^)]+)\)\s+\[ZP_OVER_IP\]$/i;
var Expressions = class {
  static {
    this.startDateTime = {
      expression: startDateTimeFull,
      matchIndex: 1,
      returnType: "string" /* STRING */
    };
  }
  static {
    this.startTime = {
      expression: startDateTime,
      matchIndex: 1,
      returnType: "string" /* STRING */
    };
  }
  static {
    this.startDate = {
      expression: startDateTime,
      matchIndex: 2,
      returnType: "string" /* STRING */
    };
  }
  static {
    this.timestamp = {
      expression: timestamp,
      matchIndex: 1,
      returnType: "number" /* NUMBER */
    };
  }
  static {
    this.pairingScreen = {
      expression: pairingScreen,
      matchIndex: 1,
      returnType: "number" /* NUMBER */
    };
  }
  static {
    this.cpuVendor = {
      expression: cpu,
      matchIndex: 1,
      returnType: "string" /* STRING */
    };
  }
  static {
    this.cpuVendorAlt = {
      expression: vendor,
      matchIndex: 1,
      returnType: "string" /* STRING */
    };
  }
  static {
    this.cpuName = {
      expression: cpu,
      matchIndex: 2,
      returnType: "string" /* STRING */
    };
  }
  static {
    this.gpuVendor = {
      expression: gpuVendor,
      matchIndex: 1,
      returnType: "string" /* STRING */
    };
  }
  static {
    this.gpuRenderer = {
      expression: gpuRenderer,
      matchIndex: 1,
      returnType: "string" /* STRING */
    };
  }
  static {
    this.openGl = {
      expression: openGl,
      matchIndex: 1,
      returnType: "string" /* STRING */
    };
  }
  static {
    this.openGlMajor = {
      expression: openGlMajorMinor,
      matchIndex: 1,
      returnType: "string" /* STRING */
    };
  }
  static {
    this.openGlMinor = {
      expression: openGlMajorMinor,
      matchIndex: 2,
      returnType: "string" /* STRING */
    };
  }
  static {
    this.ram = {
      expression: ram,
      matchIndex: 1,
      returnType: "string" /* STRING */
    };
  }
  static {
    this.platform = {
      expression: platform,
      matchIndex: 1,
      returnType: "string" /* STRING */
    };
  }
  static {
    this.profile = {
      expression: profile,
      matchIndex: 1,
      returnType: "string" /* STRING */
    };
  }
  static {
    this.resolution = {
      expression: resolution,
      matchIndex: 1,
      returnType: "string" /* STRING */
    };
  }
  static {
    this.shadowResolution = {
      expression: shadowResolution,
      matchIndex: 1,
      returnType: "string" /* STRING */
    };
  }
  static {
    this.gameVersion = {
      expression: gameVersion,
      matchIndex: 1,
      returnType: "string" /* STRING */
    };
  }
  static {
    this.launcherVersion = {
      expression: launcherVersion,
      matchIndex: 1,
      returnType: "string" /* STRING */
    };
  }
  static {
    this.playerId = {
      expression: playerId,
      matchIndex: 1,
      returnType: "string" /* STRING */
    };
  }
  static {
    this.emailAddress = {
      expression: emailAddress,
      matchIndex: 1,
      returnType: "string" /* STRING */
    };
  }
  static {
    this.antDevicePairing = {
      expression: antDevicePairing,
      matchIndex: 0,
      returnType: "string" /* STRING */
    };
  }
  static {
    this.antDeviceModel = {
      expression: antDeviceModel,
      matchIndex: 0,
      returnType: "string" /* STRING */
    };
  }
  static {
    this.antLine = {
      expression: ant,
      matchIndex: 0,
      returnType: "string" /* STRING */
    };
  }
  static {
    this.fpsLine = {
      expression: fps,
      matchIndex: 0,
      returnType: "string" /* STRING */
    };
  }
  static {
    this.ftmsLine = {
      expression: ftms,
      matchIndex: 0,
      returnType: "string" /* STRING */
    };
  }
  static {
    this.netLine = {
      expression: net,
      matchIndex: 0,
      returnType: "string" /* STRING */
    };
  }
  static {
    this.bleLine = {
      expression: ble,
      matchIndex: 0,
      returnType: "string" /* STRING */
    };
  }
  static {
    // public static groupEventsLine: Extractor = {
    //   expression: groupEventsLine,
    //   matchIndex: 0,
    //   returnType: MatchReturnType.STRING
    // };
    this.gameControllerLine = {
      expression: gameControllerLine,
      matchIndex: 0,
      returnType: "string" /* STRING */
    };
  }
  static {
    this.fpsValue = {
      expression: fpsValue,
      matchIndex: 2,
      returnType: "string" /* STRING */
    };
  }
  static {
    this.rxFailValue = {
      expression: rxFailValue,
      matchIndex: 2,
      returnType: "string" /* STRING */
    };
  }
  static {
    this.antDevice = {
      expression: antDevice,
      matchIndex: 1,
      returnType: "number" /* NUMBER */
    };
  }
  static {
    this.antDeviceSelected = {
      expression: antDeviceSelected,
      matchIndex: 3,
      returnType: "string" /* STRING */
    };
  }
  static {
    this.antSearches = {
      expression: antSearches,
      matchIndex: 1,
      returnType: "string" /* STRING */
    };
  }
  static {
    this.antFetTransferFails = {
      expression: antFetTransferFailed,
      matchIndex: 1,
      returnType: "string" /* STRING */
    };
  }
  static {
    this.antStartTimestamp = {
      expression: antStartTimestamp,
      matchIndex: 1,
      returnType: "number" /* NUMBER */
    };
  }
  static {
    this.antEndTimestamp = {
      expression: antEndTimestamp,
      matchIndex: 1,
      returnType: "number" /* NUMBER */
    };
  }
  static {
    this.routeInEvent = {
      expression: routeInEvent,
      matchIndex: 1,
      returnType: "number" /* NUMBER */
    };
  }
  static {
    this.routeInDropInDialog = {
      expression: routeInDropInDialog,
      matchIndex: 1,
      returnType: "number" /* NUMBER */
    };
  }
  static {
    this.route = {
      expression: route,
      matchIndex: 1,
      returnType: "string" /* STRING */
    };
  }
  static {
    this.networkDisconnectsTCP = {
      expression: networkDisconnectsTCP,
      matchIndex: 1,
      returnType: "string" /* STRING */
    };
  }
  static {
    this.networkUdpConnectionAttempt = {
      expression: networkUdpConnectionAttempt,
      matchIndex: 1,
      returnType: "string" /* STRING */
    };
  }
  static {
    this.networkErrorsConnectionManager = {
      expression: networkErrorsConnectionManager,
      matchIndex: 2,
      returnType: "number" /* NUMBER */
    };
  }
  static {
    this.networkMetricsUDP = {
      expression: networkMetricsUDP,
      matchIndex: -1,
      returnType: "string" /* STRING */
    };
  }
  static {
    this.networkTimeoutsUDP = {
      expression: networkTimeoutsUDP,
      matchIndex: 1,
      returnType: "string" /* STRING */
    };
  }
  static {
    this.networkTimeoutsTCP = {
      expression: networkTimeoutsTCP,
      matchIndex: 1,
      returnType: "string" /* STRING */
    };
  }
  static {
    this.networkErrorsCtS = {
      expression: networkErrorsCtS,
      matchIndex: 1,
      returnType: "string" /* STRING */
    };
  }
  static {
    this.networkErrorsCurl = {
      expression: networkErrorsCurl,
      matchIndex: 1,
      returnType: "string" /* STRING */
    };
  }
  static {
    this.networkErrorsZnet = {
      expression: networkErrorsZnet,
      matchIndex: 1,
      returnType: "string" /* STRING */
    };
  }
  static {
    this.antDeviceMakeAndModel = {
      expression: antDeviceMakeAndModel,
      matchIndex: -1,
      returnType: "string" /* STRING */
    };
  }
  static {
    this.levelLoad = {
      expression: levelLoad,
      matchIndex: -1,
      returnType: "string" /* STRING */
    };
  }
  static {
    this.gfxVendorMatch = {
      expression: gfxVendorMatch,
      matchIndex: 1,
      returnType: "string" /* STRING */
    };
  }
  static {
    this.worldClockOffset = {
      expression: worldClockOffset,
      matchIndex: 4,
      returnType: "string" /* STRING */
    };
  }
  static {
    this.bleDisconnects = {
      expression: bleDisconnects,
      matchIndex: 1,
      returnType: "string" /* STRING */
    };
  }
  static {
    this.bleDisconnectError = {
      expression: bleDisconnectError,
      matchIndex: -1,
      returnType: "string" /* STRING */
    };
  }
  static {
    this.bleDeviceConnectionStatus = {
      expression: bleDeviceConnectionStatus,
      matchIndex: -1,
      returnType: "string" /* STRING */
    };
  }
  static {
    this.bleUnpairAllDevices = {
      expression: bleUnpairAllDevices,
      matchIndex: 1,
      returnType: "number" /* NUMBER */
    };
  }
  static {
    this.bleUcsDisconnected = {
      expression: bleUcsDisconnected,
      matchIndex: 1,
      returnType: "number" /* NUMBER */
    };
  }
  static {
    this.bleDeviceSelectedNative = {
      expression: bleDeviceSelectedNative,
      matchIndex: -1,
      returnType: "string" /* STRING */
    };
  }
  static {
    this.bleDeviceSelectedCompanionApp = {
      expression: bleDeviceSelectedCompanionApp,
      matchIndex: -1,
      returnType: "string" /* STRING */
    };
  }
  static {
    this.bleDeviceSelectedLan = {
      expression: bleDeviceSelectedLan,
      matchIndex: -1,
      returnType: "string" /* STRING */
    };
  }
  static {
    this.bleFtmsResends = {
      expression: bleFtmsResends,
      matchIndex: 1,
      returnType: "string" /* STRING */
    };
  }
  static {
    this.bleFtmsTrainerResets = {
      expression: bleFtmsTrainerResets,
      matchIndex: 1,
      returnType: "string" /* STRING */
    };
  }
  static {
    this.latencyThresholdTest = {
      expression: latencyThresholdTest,
      matchIndex: -1,
      returnType: "string" /* STRING */
    };
  }
  static {
    this.groupEvent = {
      expression: groupEvent,
      matchIndex: 0,
      // 0 if you want to capture all groups, or specify the index for specific group
      returnType: "string" /* STRING */
    };
  }
  static {
    this.videoCapture = {
      expression: videoCapture,
      matchIndex: 2,
      returnType: "string" /* STRING */
    };
  }
  static {
    this.rubberBanding = {
      expression: rubberBanding,
      matchIndex: 3,
      returnType: "string" /* STRING */
    };
  }
  static {
    this.groupEventLateJoin = {
      expression: groupEventLateJoin,
      matchIndex: 0,
      // 0 if you want to capture all groups, or specify the index for specific group
      returnType: "string" /* STRING */
    };
  }
  static {
    this.steeringAvailable = {
      expression: steeringAvailable,
      matchIndex: 2,
      // 2nd group captures TRUE or FALSE
      returnType: "string" /* STRING */
    };
  }
  static {
    this.brakingAvailable = {
      expression: brakingAvailable,
      matchIndex: 2,
      // 2nd group captures TRUE or FALSE
      returnType: "string" /* STRING */
    };
  }
  static {
    this.companionAppConnectionAttempts = {
      expression: companionAppConnectionAttempts,
      matchIndex: 1,
      returnType: "string" /* STRING */
    };
  }
  static {
    this.zpProtocolLine = {
      expression: zpProtocolLine,
      matchIndex: 0,
      returnType: "string" /* STRING */
    };
  }
  static {
    this.zpBleConfig = {
      expression: zpBleConfig,
      matchIndex: -1,
      returnType: "string" /* STRING */
    };
  }
  static {
    this.zpDeviceInfo = {
      expression: zpDeviceInfo,
      matchIndex: -1,
      returnType: "string" /* STRING */
    };
  }
  static {
    this.zpTimeout = {
      expression: zpTimeout,
      matchIndex: -1,
      returnType: "string" /* STRING */
    };
  }
  static {
    this.zpSyncFailure = {
      expression: zpSyncFailure,
      matchIndex: -1,
      returnType: "string" /* STRING */
    };
  }
  static {
    this.zpDecryptionError = {
      expression: zpDecryptionError,
      matchIndex: -1,
      returnType: "string" /* STRING */
    };
  }
  static {
    this.zpStatusFailure = {
      expression: zpStatusFailure,
      matchIndex: -1,
      returnType: "string" /* STRING */
    };
  }
  static {
    this.zpStateChange = {
      expression: zpStateChange,
      matchIndex: -1,
      returnType: "string" /* STRING */
    };
  }
  static {
    this.zpDeviceAssignment = {
      expression: zpDeviceAssignment,
      matchIndex: -1,
      returnType: "string" /* STRING */
    };
  }
};

// src/constants.ts
var VERSION = "2.2";
var MILLISECONDS_IN_A_SECOND = 1e3;
var MAX_ANT_CHANNELS = 4;
var FOUR_HZ = 4;
var UNKNOWN = "Unknown";

// src/functions/extractor/getMatch.ts
function getMatch(input, extractor, reverse = false, expressionSubstitutionKey = void 0, expressionSubstitutionValue = void 0) {
  let result = void 0;
  let expression = extractor.expression;
  if (expressionSubstitutionKey !== void 0 && expressionSubstitutionValue !== void 0) {
    const newSource = expression.source.replace(
      expressionSubstitutionKey,
      expressionSubstitutionValue
    );
    expression = new RegExp(newSource, expression.flags);
  }
  if (Array.isArray(input)) {
    let found = false;
    if (reverse) {
      let i = input.length - 1;
      const j = 0;
      while (i >= j && found === false) {
        ({ result, found } = matchInString(
          expression,
          extractor.matchIndex,
          extractor.returnType,
          input[i]
        ));
        i = i - 1;
      }
    } else {
      let i = 0;
      const j = input.length;
      while (i < j && found === false) {
        ({ result, found } = matchInString(
          expression,
          extractor.matchIndex,
          extractor.returnType,
          input[i]
        ));
        i = i + 1;
      }
    }
  } else {
    ({ result } = matchInString(
      expression,
      extractor.matchIndex,
      extractor.returnType,
      input
    ));
  }
  if (extractor.returnType === "string" /* STRING */ && result === void 0) {
    return UNKNOWN;
  }
  return result;
}
function matchInString(expression, matchIndex, returnType, entry) {
  let result = void 0;
  let found = false;
  const match = expression.exec(entry);
  if (match !== null && match[matchIndex] !== null) {
    if (returnType === "number" /* NUMBER */) {
      result = parseInt(match[matchIndex], 10);
    } else {
      result = match[matchIndex];
    }
    found = true;
  }
  return { result, found };
}

// src/functions/format/utcTime.ts
var MILLISECONDS_IN_A_DAY = 864e5;
function parseUtc(time, date) {
  const t = time.match(/^(\d{1,2}):(\d{2}):(\d{2})$/);
  const d = date.match(
    /^(\d{4})-(\d{1,2})-(\d{1,2})$/
  );
  if (!t || !d) {
    return NaN;
  }
  const [hours, minutes2, seconds] = [Number(t[1]), Number(t[2]), Number(t[3])];
  const [year, month, day] = [Number(d[1]), Number(d[2]), Number(d[3])];
  if (hours > 23 || minutes2 > 59 || seconds > 59) {
    return NaN;
  }
  const ms = Date.UTC(year, month - 1, day, hours, minutes2, seconds);
  return new Date(ms).getUTCDate() === day ? ms : NaN;
}
function startOfUtcDay(ms) {
  return Math.floor(ms / MILLISECONDS_IN_A_DAY) * MILLISECONDS_IN_A_DAY;
}
function iso(ms) {
  return Number.isFinite(ms) ? new Date(ms).toISOString() : void 0;
}
function formatUtcDate(ms) {
  return iso(ms)?.slice(0, 10) ?? "Invalid date";
}
function formatUtcDateTime(ms) {
  return iso(ms)?.slice(0, 19) ?? "Invalid date";
}
function parseHms(str) {
  const m = str.match(/^(\d+):(\d+)(?::(\d+))?$/);
  if (!m) {
    return void 0;
  }
  return {
    hours: Number(m[1]),
    minutes: Number(m[2]),
    seconds: Number(m[3] ?? 0)
  };
}

// src/functions/prep/epochify.ts
var FULL_DATE_TIME = /^(\d{4}-\d{1,2}-\d{1,2})[ T](\d{1,2}:\d{2}:\d{2})(?:\.\d+)?$/;
function epochify(str) {
  const entries = toArray(str);
  const start = getMatch(entries, Expressions.startDateTime);
  const lines = [];
  const previousTime = {
    dateTime: void 0,
    unixtimestamp: void 0
  };
  const [startTime, startDate] = (start ?? "").trim().split(/\s+/);
  const startMs = parseUtc(startTime ?? "", startDate ?? "");
  let logDay = startOfUtcDay(
    Number.isNaN(startMs) ? Date.now() : startMs
  );
  let lastHour = void 0;
  let logDayFormatted = formatUtcDate(logDay);
  const timestampCache = /* @__PURE__ */ new Map();
  const max2 = entries.length;
  for (let i = 0; i < max2; i = i + 1) {
    const indexOfBracket = entries[i].indexOf("]");
    const stamp = entries[i].substring(1, indexOfBracket);
    const value = entries[i].substring(indexOfBracket + 2);
    const full = stamp.match(FULL_DATE_TIME);
    let time = "";
    let date = "";
    if (full) {
      date = full[1];
      time = zeroPad(full[2]);
    } else {
      time = zeroPad(stamp);
      const hour = parseInt(time.substring(0, time.indexOf(":")));
      if (!lastHour) {
        lastHour = hour;
      }
      if (hour > lastHour) {
        lastHour = hour;
      }
      if (hour < lastHour) {
        lastHour = hour;
        logDay = logDay + MILLISECONDS_IN_A_DAY;
        logDayFormatted = formatUtcDate(logDay);
      }
      date = logDayFormatted;
    }
    const dateTime = `${time} ${date}`;
    if (previousTime.dateTime && previousTime.dateTime === dateTime) {
      lines.push(`[${previousTime.unixtimestamp}] ${value}`);
    } else {
      const cacheKey = dateTime;
      let unixtimestamp = 0;
      if (timestampCache.has(cacheKey)) {
        unixtimestamp = timestampCache.get(cacheKey);
      } else {
        unixtimestamp = parseUtc(time, date);
        timestampCache.set(cacheKey, unixtimestamp);
      }
      if (previousTime.unixtimestamp !== void 0 && previousTime.unixtimestamp > unixtimestamp) {
        continue;
      }
      lines.push(`[${unixtimestamp}] ${value}`);
      previousTime.dateTime = dateTime;
      previousTime.unixtimestamp = unixtimestamp;
    }
  }
  return lines;
}

// src/functions/prep/normalize.ts
function normalize(str) {
  const lines = str.split(/[\r\n]+/);
  const filteredLines = lines.filter(
    (line) => /^\[[^\]]*\].*/i.test(line)
  );
  return filteredLines.join("\n");
}

// src/types/entryType.ts
var EntryType = /* @__PURE__ */ ((EntryType2) => {
  EntryType2[EntryType2["ANT"] = 0] = "ANT";
  EntryType2[EntryType2["ANT_DEVICE_PAIRINGS"] = 1] = "ANT_DEVICE_PAIRINGS";
  EntryType2[EntryType2["ANT_DEVICE_MODEL"] = 2] = "ANT_DEVICE_MODEL";
  EntryType2[EntryType2["BLE"] = 3] = "BLE";
  EntryType2[EntryType2["ZP_OVER_IP"] = 4] = "ZP_OVER_IP";
  EntryType2[EntryType2["NETWORK"] = 5] = "NETWORK";
  EntryType2[EntryType2["FPS"] = 6] = "FPS";
  EntryType2[EntryType2["FTMS"] = 7] = "FTMS";
  EntryType2[EntryType2["OTHER"] = 8] = "OTHER";
  return EntryType2;
})(EntryType || {});

// src/functions/prep/getEntryType.ts
var REGEX_PATTERNS = {
  antDevicePairing: /^\[[^\]]*\]\s+?(\[?ANT\]?|\[?ANT_IMPORTANT\]?)\s*:?\s*pairing\s+?deviceid\s\d*\s+?to\s+?channel\s+?\d.*$/i,
  antDeviceModel: /^\[[^\]]*\]\s+?\[?ANT\s*:?\s*\]?\s*did\s+?\d*\s+?mfg.*$/i,
  antLine: /^\[[^\]]*\]\s+((\[ant\]|\[ant_important\]|ant|calibration).*|(.*\[ant\]))$/i,
  bleLine: /^\[[^\]]*\](?!.*\b(?:unable)\b).*(\bble\b|\bbleDevice\b|\bble\s\(zc\)|\bble\s\(lan\)|\(ble\)|\[BLE\]).*$/i,
  netLine: /^\[[^\]]*\]\s+?(?:(?!INFO LEVEL|ERROR LEVEL|DISCONNECT ERROR|WARNING LEVEL).)*?\[?(info|warn|error|znet|connectionmanager)\]?\s?.*$/i,
  fpsLine: /^\[[^\]]*\]\s+?\[?[^:]*\]?\s*fps\s+?.*$/i,
  ftmsLine: /^\[[^\]]*\]\s+?\[?ftms\]?\s+?.*$/i,
  zpProtocol: /^\[([^\]]*)\]\s+?\[ZwiftProtocol\]\s+(.*)$/i,
  zpBleConfig: /^\[([^\]]*)\]\s+?\[BLE\]\s+Device\s+use\s+(\d+)\s+for\s+"([^"]+)"\s+configured\s+for\s+Zwift\s+Protocol.*$/i,
  zpDeviceAssignment: /^\[([^\]]*)\]\s+([^:]+):\s+([^(]+)\s+\(([^)]+)\)\s+\[ZP_OVER_IP\]$/i
};
var FAST_PATTERNS = {
  // Look for common substrings first before regex
  ant: ["[ant]", "[ant_important]", "ant:", "ant  :", "ant ", "calibration"],
  ble: ["ble", "[BLE]", "ble (zc)", "ble (lan)"],
  fps: ["fps"],
  ftms: ["ftms"],
  pairing: ["pairing deviceid"],
  deviceModel: ["did ", " mfg "],
  zpProtocol: ["[ZwiftProtocol]"],
  zpConfig: ["configured for Zwift Protocol"],
  zpDeviceAssignment: ["[ZP_OVER_IP]"]
};
function getEntryType(input) {
  if (!input || input.length < 10) {
    return 8 /* OTHER */;
  }
  const lowerInput = input.toLowerCase();
  if (lowerInput.includes("[zwiftprotocol]")) {
    if (REGEX_PATTERNS.zpProtocol.test(input)) {
      return 4 /* ZP_OVER_IP */;
    }
  }
  if (lowerInput.includes("configured for zwift protocol")) {
    if (REGEX_PATTERNS.zpBleConfig.test(input)) {
      return 4 /* ZP_OVER_IP */;
    }
  }
  if (lowerInput.includes("[zp_over_ip]")) {
    if (REGEX_PATTERNS.zpDeviceAssignment.test(input)) {
      return 4 /* ZP_OVER_IP */;
    }
  }
  if (lowerInput.includes("pairing deviceid")) {
    if (REGEX_PATTERNS.antDevicePairing.test(input)) {
      return 1 /* ANT_DEVICE_PAIRINGS */;
    }
  }
  if (lowerInput.includes("did ") && lowerInput.includes(" mfg ")) {
    if (REGEX_PATTERNS.antDeviceModel.test(input)) {
      return 2 /* ANT_DEVICE_MODEL */;
    }
  }
  for (const pattern of FAST_PATTERNS.ant) {
    if (lowerInput.includes(pattern)) {
      if (REGEX_PATTERNS.antLine.test(input)) {
        return 0 /* ANT */;
      }
      break;
    }
  }
  for (const pattern of FAST_PATTERNS.ble) {
    if (lowerInput.includes(pattern)) {
      if (REGEX_PATTERNS.bleLine.test(input)) {
        return 3 /* BLE */;
      }
      break;
    }
  }
  if (lowerInput.includes("fps")) {
    if (REGEX_PATTERNS.fpsLine.test(input)) {
      return 6 /* FPS */;
    }
  }
  if (lowerInput.includes("ftms")) {
    if (REGEX_PATTERNS.ftmsLine.test(input)) {
      return 7 /* FTMS */;
    }
  }
  if (lowerInput.includes("info") || lowerInput.includes("warn") || lowerInput.includes("error") || lowerInput.includes("znet") || lowerInput.includes("connectionmanager")) {
    if (REGEX_PATTERNS.netLine.test(input)) {
      return 5 /* NETWORK */;
    }
  }
  return 8 /* OTHER */;
}

// src/functions/prep/mapEntries.ts
function mapEntries(input) {
  const result = /* @__PURE__ */ new Map();
  const estimatedTotal = input.length;
  const antEntries = [];
  const antDevicePairings = [];
  const antDeviceModel2 = [];
  const bleEntries = [];
  const zpEntries = [];
  const fpsEntries = [];
  const networkEntries = [];
  const ftmsEntries = [];
  const otherEntries = [];
  if (estimatedTotal > 1e3) {
    antEntries.length = 0;
    networkEntries.length = 0;
    otherEntries.length = 0;
  }
  let i = 0;
  const length = input.length;
  while (i < length) {
    const entry = input[i];
    const entryType = getEntryType(entry);
    switch (entryType) {
      case 0 /* ANT */:
        antEntries.push(entry);
        break;
      case 1 /* ANT_DEVICE_PAIRINGS */:
        antDevicePairings.push(entry);
        break;
      case 2 /* ANT_DEVICE_MODEL */:
        antDeviceModel2.push(entry);
        break;
      case 3 /* BLE */:
        bleEntries.push(entry);
        break;
      case 4 /* ZP_OVER_IP */:
        zpEntries.push(entry);
        break;
      case 6 /* FPS */:
        fpsEntries.push(entry);
        break;
      case 5 /* NETWORK */:
        networkEntries.push(entry);
        break;
      case 7 /* FTMS */:
        ftmsEntries.push(entry);
        break;
      default:
        otherEntries.push(entry);
        break;
    }
    i++;
  }
  result.set(0 /* ANT */, antEntries);
  result.set(1 /* ANT_DEVICE_PAIRINGS */, antDevicePairings);
  result.set(2 /* ANT_DEVICE_MODEL */, antDeviceModel2);
  result.set(3 /* BLE */, bleEntries);
  result.set(4 /* ZP_OVER_IP */, zpEntries);
  result.set(6 /* FPS */, fpsEntries);
  result.set(5 /* NETWORK */, networkEntries);
  result.set(7 /* FTMS */, ftmsEntries);
  result.set(8 /* OTHER */, otherEntries);
  return result;
}

// src/types/progress.ts
var ProgressStage = /* @__PURE__ */ ((ProgressStage2) => {
  ProgressStage2["INITIALIZATION"] = "initialization";
  ProgressStage2["PREPROCESSING"] = "preprocessing";
  ProgressStage2["PARSING"] = "parsing";
  ProgressStage2["ANALYSIS"] = "analysis";
  ProgressStage2["VALIDATION"] = "validation";
  ProgressStage2["COMPLETE"] = "complete";
  return ProgressStage2;
})(ProgressStage || {});
var DEFAULT_PROGRESS_CONFIG = {
  enabled: true,
  throttleMs: 250,
  // 4 updates per second - good for WebSocket
  includeProcessingRate: true,
  customMetadata: void 0
};

// src/functions/session/duration.ts
function duration(lines) {
  const firstTimestamp = getMatch(
    lines[0],
    Expressions.timestamp
  );
  const lastTimestamp = getMatch(
    lines[lines.length - 1],
    Expressions.timestamp
  );
  return (lastTimestamp - firstTimestamp) / MILLISECONDS_IN_A_SECOND;
}

// src/functions/format/humanizeDuration.ts
function humanizeDuration(str) {
  const {
    hours,
    minutes: mins,
    seconds
  } = parseHms(str) ?? {
    hours: 0,
    minutes: 0,
    seconds: 0
  };
  let humanizedDuration = "";
  if (hours > 0) {
    humanizedDuration = `${hours} hr${hours === 0 || hours > 1 ? "s" : ""} ${mins} min${mins === 0 || mins > 1 ? "s" : ""}`;
  } else if (mins > 0) {
    humanizedDuration = `${mins} min${mins === 0 || mins > 1 ? "s" : ""} ${seconds} sec${seconds === 0 || seconds > 1 ? "s" : ""}`;
  } else if (seconds > 0) {
    humanizedDuration = `${seconds} sec${seconds === 0 || seconds > 1 ? "s" : ""}`;
  }
  return humanizedDuration;
}

// src/functions/format/toHoursMinutesSeconds.ts
function toHoursMinutesSeconds(totalSeconds) {
  const hours = Math.floor(totalSeconds / 3600) % 24;
  const minutes2 = Math.floor(totalSeconds / 60) % 60;
  const seconds = totalSeconds % 60;
  return [hours, minutes2, seconds].map((v) => v < 10 ? "0" + v : v).join(":");
}

// src/functions/session/parseSession.ts
function parseSession(input) {
  const session = {
    startTimestampMilliseconds: 0,
    startDateTime: void 0,
    endTimestampMilliseconds: 0,
    endDateTime: void 0,
    durationInSeconds: 0,
    durationFormatted: void 0,
    humanizedDuration: void 0,
    loadingTime: void 0,
    gameVersion: void 0,
    launcherVersion: void 0,
    playerId: void 0,
    emailAddress: void 0,
    antDevices: [],
    bleDevicesNative: [],
    bleDevicesCompanion: [],
    bleDevicesLan: [],
    isVideoCaptureEnabled: false
  };
  const startTimestampMatch = input[0].match(
    RegExp("\\[(\\d*)\\]")
  );
  const startTimestamp = startTimestampMatch !== null ? startTimestampMatch[1] : "0";
  session.startTimestampMilliseconds = parseInt(startTimestamp, 10);
  session.durationInSeconds = duration(input);
  session.endTimestampMilliseconds = session.startTimestampMilliseconds + session.durationInSeconds * MILLISECONDS_IN_A_SECOND;
  session.startDateTime = formatUtcDateTime(session.startTimestampMilliseconds);
  session.endDateTime = formatUtcDateTime(session.endTimestampMilliseconds);
  session.durationFormatted = toHoursMinutesSeconds(session.durationInSeconds);
  session.humanizedDuration = humanizeDuration(session.durationFormatted);
  const pairingScreenTimestamp = getMatch(
    input,
    Expressions.pairingScreen
  );
  if (pairingScreenTimestamp !== void 0) {
    session.loadingTime = humanizeDuration(
      toHoursMinutesSeconds(
        (pairingScreenTimestamp - session.startTimestampMilliseconds) / MILLISECONDS_IN_A_SECOND
      )
    );
  }
  session.gameVersion = getMatch(input, Expressions.gameVersion);
  session.launcherVersion = getMatch(
    input,
    Expressions.launcherVersion
  );
  session.playerId = getMatch(input, Expressions.playerId);
  session.emailAddress = getMatch(input, Expressions.emailAddress);
  const isVideoCaptureEnabled = getMatch(
    input,
    Expressions.videoCapture
  );
  if (isVideoCaptureEnabled !== void 0) {
    session.isVideoCaptureEnabled = isVideoCaptureEnabled.toUpperCase() === "ENABLED";
  }
  return session;
}

// src/types/worlds.ts
var Worlds = /* @__PURE__ */ new Map([
  [0, "Menu"],
  [1, "Watopia"],
  [2, "Richmond"],
  [3, "London"],
  [4, "New York"],
  [5, "Innsbruck"],
  [6, "Bologna TT"],
  [7, "Yorkshire"],
  [8, "Crit City"],
  [9, "Makuri Islands"],
  [10, "France"],
  [11, "Paris"],
  [13, "Scotland"]
]);

// src/functions/activity/parseActivities.ts
function parseActivities(input, sessionEndTimestampMilliseconds) {
  const activities = [];
  let i = 0;
  const j = input.length;
  while (i < j) {
    const match = Expressions.levelLoad.expression.exec(input[i]);
    if (match !== null && match.length >= 2) {
      const time = parseInt(match[1], 10);
      const worldId = parseInt(match[2], 10);
      const activity = {
        logStartLineIndex: i,
        logEndLineIndex: 0,
        worldId,
        world: Worlds.get(worldId),
        route: void 0,
        startTime: void 0,
        startTimestampMilliseconds: time,
        endTimestampMilliseconds: 0,
        endTime: void 0,
        durationSeconds: 0,
        durationFormatted: void 0,
        humanizedDuration: void 0,
        fps: void 0,
        antDisconnects: {
          columns: [],
          points: []
        },
        antRxFailures: [],
        bleDisconnects: {
          columns: [],
          points: [],
          summary: {
            totalDisconnects: 0,
            errorDisconnects: 0,
            deliberateDisconnects: 0
          }
        },
        bleFtmsResends: {
          columns: [],
          points: []
        },
        bleFtmsTrainerResets: {
          columns: [],
          points: []
        },
        networkTimeoutsUdp: {
          columns: [],
          points: []
        },
        networkErrorsUdp: {
          columns: [],
          points: []
        },
        networkDisconnectsUdp: {
          columns: [],
          points: []
        },
        networkConnectionAttemptsUdp: {
          columns: [],
          points: []
        },
        networkTimeoutsTcp: {
          columns: [],
          points: []
        },
        networkErrorsTcp: {
          columns: [],
          points: []
        },
        networkDisconnectsTcp: {
          columns: [],
          points: []
        },
        networkMetricsUdp: {
          minStc: 0,
          avgStc: 0,
          maxStc: 0,
          minCts: 0,
          avgCts: 0,
          maxCts: 0,
          columns: [],
          points: []
        },
        worldClockOffsets: {
          columns: [],
          points: []
        },
        latencyTestFailures: {
          columns: [],
          points: []
        },
        xaxis: {
          columns: [],
          points: []
        },
        antFetTransferFails: {
          columns: [],
          points: []
        }
      };
      activities.push(activity);
    }
    i = i + 1;
  }
  let previousActivity = void 0;
  activities.forEach((activity, k) => {
    let durationSeconds = 0;
    if (previousActivity !== void 0) {
      previousActivity.logEndLineIndex = activity.logStartLineIndex - 1;
      durationSeconds = (activity.startTimestampMilliseconds - previousActivity.startTimestampMilliseconds) / MILLISECONDS_IN_A_SECOND;
      previousActivity.endTimestampMilliseconds = activity.startTimestampMilliseconds;
      previousActivity.durationSeconds = durationSeconds;
    }
    previousActivity = activity;
    if (k === activities.length - 1) {
      activity.logEndLineIndex = i;
      activity.endTimestampMilliseconds = sessionEndTimestampMilliseconds;
      durationSeconds = (activity.endTimestampMilliseconds - activity.startTimestampMilliseconds) / 1e3;
      activity.durationSeconds = durationSeconds;
    }
  });
  previousActivity = void 0;
  activities.forEach((activity) => {
    const currentActivityLogSlice = input.slice(
      activity.logStartLineIndex,
      activity.logEndLineIndex
    );
    const mappedEntries = mapEntries(
      currentActivityLogSlice
    );
    const routeSetInEvent = getMatch(
      mappedEntries.get(8 /* OTHER */),
      Expressions.routeInEvent
    );
    const routeSetInDropInDialog = getMatch(
      mappedEntries.get(8 /* OTHER */),
      Expressions.routeInDropInDialog
    );
    if (routeSetInEvent !== void 0 || routeSetInDropInDialog !== void 0) {
      activity.route = getMatch(
        mappedEntries.get(8 /* OTHER */),
        Expressions.route
      );
    }
    if (activity.route === void 0 && previousActivity !== void 0) {
      const previousLogSlice = input.slice(
        previousActivity.logStartLineIndex,
        previousActivity.logEndLineIndex
      );
      const mappedEntries2 = mapEntries(previousLogSlice);
      activity.route = getMatch(
        mappedEntries2.get(8 /* OTHER */),
        Expressions.route,
        true
      );
    }
    activity.startTime = formatUtcDateTime(activity.startTimestampMilliseconds);
    activity.endTime = formatUtcDateTime(activity.endTimestampMilliseconds);
    activity.humanizedDuration = humanizeDuration(
      toHoursMinutesSeconds(activity.durationSeconds)
    );
    previousActivity = activity;
  });
  activities.forEach((activity) => {
    const activityLogSlice = input.slice(
      activity.logStartLineIndex,
      activity.logEndLineIndex
    );
    const groupEventDetails = getMatch(
      activityLogSlice,
      Expressions.groupEvent
    );
    if (groupEventDetails) {
      const groupEventMatches = groupEventDetails.match(Expressions.groupEvent.expression);
      if (groupEventMatches) {
        activity.groupEventDetails = {
          groupName: groupEventMatches[2],
          subgroupName: groupEventMatches[3],
          startTime: groupEventMatches[4],
          isSteeringAvailable: false,
          // Default value, modify as needed
          isBrakingAvailable: false,
          // Default value, modify as needed
          isLateJoin: false,
          // Default value, modify as needed
          isRubberBanding: false
          // Default value, modify as needed
        };
        const brakingMatch = getMatch(
          activityLogSlice,
          Expressions.brakingAvailable
        );
        if (brakingMatch !== void 0) {
          activity.groupEventDetails.isBrakingAvailable = brakingMatch.toUpperCase() === "TRUE";
        }
        const steeringMatch = getMatch(
          activityLogSlice,
          Expressions.steeringAvailable
        );
        if (steeringMatch !== void 0) {
          activity.groupEventDetails.isSteeringAvailable = steeringMatch.toUpperCase() === "TRUE";
        }
        const lateJoinMatch = getMatch(
          activityLogSlice,
          Expressions.groupEventLateJoin
        );
        if (lateJoinMatch !== void 0 && lateJoinMatch.toUpperCase() !== "UNKNOWN") {
          activity.groupEventDetails.isLateJoin = true;
        }
        const rubberbandingMatch = getMatch(
          activityLogSlice,
          Expressions.rubberBanding
        );
        if (rubberbandingMatch !== void 0) {
          activity.groupEventDetails.isRubberBanding = rubberbandingMatch.toUpperCase() === "ON";
        }
      }
    }
  });
  return activities;
}

// src/functions/format/titleCase.ts
function titleCase(str) {
  const wholeWordExceptions = [
    "PC",
    "AMD",
    "ATi",
    "OpenGL",
    "SRM",
    "iBike",
    "MiPulse",
    "CycleOps/PowerTap",
    "QUBO",
    "Drivo/Kura",
    "Power2Max",
    "NVIDIA",
    "CPU",
    "GeForce",
    "GTX",
    "GPU"
  ];
  const subStrExceptions = ["GHz"];
  let titleCaseStr = str.replace(/([^\W_]+[^\s-]*) */g, (s) => {
    return s.charAt(0).toUpperCase() + s.substr(1).toLowerCase();
  });
  wholeWordExceptions.forEach((ex) => {
    titleCaseStr = titleCaseStr.replace(
      new RegExp("\\b" + ex + "\\b", "gi"),
      ex
    );
  });
  subStrExceptions.forEach((ex) => {
    titleCaseStr = titleCaseStr.replace(new RegExp(ex, "gi"), ex);
  });
  return titleCaseStr;
}

// src/functions/format/cleanString.ts
function cleanString(str) {
  return str.replace(/\(r\)|\(c\)|\(tm\)/gi, "").replace(/\s+/g, " ").trim();
}

// src/types/platforms.ts
var PlatformTypeNames = /* @__PURE__ */ new Map([
  [0 /* PC */, "PC"],
  [1 /* MAC */, "Mac"],
  [3 /* ANDROID */, "Android"],
  [4 /* IOS */, "iOS"],
  [5 /* ATV */, "tvOS"]
]);

// src/functions/session/parsePlatform.ts
function parsePlatform(input) {
  const platformString = getMatch(
    input,
    Expressions.platform
  );
  if (platformString === void 0) {
    return [UNKNOWN, void 0];
  }
  const lowerPlatformString = platformString.toLowerCase();
  if (lowerPlatformString === "pc") {
    return [platformString, 0 /* PC */];
  }
  if (lowerPlatformString.includes("mac")) {
    return [platformString, 1 /* MAC */];
  }
  if (lowerPlatformString.includes("android") || lowerPlatformString.includes("samsung")) {
    return [platformString, 3 /* ANDROID */];
  }
  if (lowerPlatformString.includes("iphone") || lowerPlatformString.includes("ipad") || lowerPlatformString.includes("ipod")) {
    return [platformString, 4 /* IOS */];
  }
  return [platformString, void 0];
}

// src/functions/format/cleanCpuVendor.ts
function cleanCpuVendor(str) {
  return str.replace(/[\d]{1,2}th\sgen/gi, "").replace(/\s+/g, " ").trim();
}

// src/functions/format/correctRamAmount.ts
function correctRamAmount(amount) {
  if (amount.includes("GB")) {
    const gbValue = parseInt(amount);
    if (gbValue > 512) {
      const roundedValue = Math.round(gbValue / 1024);
      return `${roundedValue}GB`;
    } else {
      return `${gbValue}GB`;
    }
  } else if (amount.includes("MB")) {
    const mbValue = parseInt(amount);
    if (mbValue > 1024) {
      const roundedValue = Math.round(mbValue / 1024);
      return `${roundedValue}GB`;
    } else {
      return `${mbValue}MB`;
    }
  } else {
    return amount;
  }
}

// src/functions/system/parseSystem.ts
function parseSystem(input) {
  const system = {
    device: void 0,
    platformType: void 0,
    platformName: void 0,
    cpuVendor: void 0,
    cpuName: void 0,
    gpuVendor: void 0,
    gpuRenderer: void 0,
    ram: void 0,
    openGlMajor: void 0,
    openGlMinor: void 0,
    resolution: void 0,
    profile: void 0,
    shadowResolution: void 0,
    gfxVendorMatch: void 0,
    gfxVendorMatchFound: false
  };
  system.cpuVendor = titleCase(
    cleanCpuVendor(
      cleanString(getMatch(input, Expressions.cpuVendor))
    )
  );
  system.cpuName = cleanString(getMatch(input, Expressions.cpuName));
  system.gpuVendor = titleCase(
    cleanString(getMatch(input, Expressions.gpuVendor))
  );
  system.resolution = getMatch(input, Expressions.resolution, true);
  system.profile = getMatch(input, Expressions.profile);
  system.shadowResolution = getMatch(
    input,
    Expressions.shadowResolution
  );
  system.openGlMajor = getMatch(input, Expressions.openGlMajor);
  system.openGlMinor = getMatch(input, Expressions.openGlMinor);
  const [device, platformType] = parsePlatform(input);
  system.device = device;
  system.platformType = platformType;
  if (system.platformType !== void 0) {
    system.platformName = PlatformTypeNames.get(system.platformType);
  } else {
    system.platformName = UNKNOWN;
  }
  const ram2 = getMatch(input, Expressions.ram);
  if (system.platformName === PlatformTypeNames.get(0 /* PC */)) {
    system.ram = correctRamAmount(ram2);
  } else {
    system.ram = ram2;
  }
  const gfxVendorMatch2 = getMatch(
    input,
    Expressions.gfxVendorMatch
  );
  if (gfxVendorMatch2 !== UNKNOWN) {
    system.gfxVendorMatch = titleCase(cleanString(gfxVendorMatch2));
    system.gfxVendorMatchFound = true;
  }
  const gpuRenderer2 = getMatch(
    input,
    Expressions.gpuRenderer
  );
  if (gpuRenderer2 === void 0 || gpuRenderer2 === UNKNOWN) {
    system.gpuRenderer = system.gfxVendorMatch;
  } else if (gpuRenderer2.lastIndexOf("/") > 0) {
    system.gpuRenderer = cleanString(gpuRenderer2.split("/")[0]);
  } else {
    system.gpuRenderer = cleanString(gpuRenderer2);
  }
  if (system.cpuVendor === titleCase(cleanString(UNKNOWN))) {
    system.cpuVendor = system.gpuVendor;
  }
  if ((system.cpuName === titleCase(cleanString(UNKNOWN)) || system.cpuName === "") && system.gfxVendorMatch !== void 0) {
    system.cpuName = system.gfxVendorMatch;
  } else if (system.cpuName === titleCase(cleanString(UNKNOWN)) || system.cpuName === "") {
    system.cpuName = titleCase(cleanString(UNKNOWN));
  }
  return system;
}

// src/functions/extractor/getMatchAllGroups.ts
function getMatchAllGroups(input, extractor, reverse = false, matchAll = false, expressionSubstitutionKey = void 0, expressionSubstitutionValue = void 0) {
  let expression = extractor.expression;
  if (expressionSubstitutionKey !== void 0 && expressionSubstitutionValue !== void 0) {
    const newSource = expression.source.replace(
      expressionSubstitutionKey,
      expressionSubstitutionValue
    );
    expression = new RegExp(newSource, expression.flags);
  }
  const results = [];
  let found = false;
  let done = false;
  let result = [];
  function processEntry(i) {
    ({ result, found } = getMatchInString(expression, input[i]));
    if (found) {
      results.push(result);
      if (matchAll === false) {
        done = true;
      }
    }
  }
  if (reverse) {
    let i = input.length - 1;
    const j = 0;
    while (i >= j && done === false) {
      processEntry(i);
      i = i - 1;
    }
  } else {
    let i = 0;
    const j = input.length;
    while (i < j && done === false) {
      processEntry(i);
      i = i + 1;
    }
  }
  return results;
}
function getMatchInString(expression, entry) {
  const result = [];
  let found = false;
  const matches = expression.exec(entry);
  if (matches !== null && matches.length > 0) {
    let i = 1;
    const j = matches.length;
    while (i < j) {
      const key = i;
      if (Object.prototype.hasOwnProperty.call(matches, key)) {
        result.push(matches[key]);
      }
      i = i + 1;
    }
    found = true;
  }
  return { result, found };
}

// src/functions/ant/parseAntDevices.ts
function parseAntDevices(mappedEntries) {
  const antLines = mappedEntries.get(0 /* ANT */);
  const devicePairingsHash = {};
  const devicePairingsDistinct = [];
  let channel = 1;
  const antDevicePairings = mappedEntries.get(
    1 /* ANT_DEVICE_PAIRINGS */
  );
  while (channel <= MAX_ANT_CHANNELS) {
    const matches = getMatchAllGroups(
      antDevicePairings,
      Expressions.antDevice,
      true,
      true,
      CHANNEL_ID,
      `${channel}`
    );
    if (matches !== void 0) {
      matches.forEach((match) => {
        const timestamp2 = parseInt(match[0], 10);
        const deviceId = parseInt(match[1], 10);
        const antDevice2 = {
          pairingType: 0 /* ANT */,
          timestamp: timestamp2,
          channelId: channel,
          deviceId,
          model: UNKNOWN,
          profile: UNKNOWN
        };
        const hashKey = `${channel}`;
        if (Object.keys(devicePairingsHash).includes(hashKey)) {
          const existingDevicesForChannel = devicePairingsHash[hashKey].find((device) => {
            return device.deviceId === deviceId;
          });
          if (existingDevicesForChannel === void 0) {
            devicePairingsHash[hashKey].push(antDevice2);
          }
        } else {
          devicePairingsHash[hashKey] = [antDevice2];
        }
      });
    }
    channel = channel + 1;
  }
  Object.keys(devicePairingsHash).forEach((key) => {
    devicePairingsDistinct.push(...devicePairingsHash[key]);
  });
  devicePairingsDistinct.forEach((device) => {
    const deviceDetails = getMatchAllGroups(
      antLines,
      Expressions.antDeviceSelected,
      true,
      false,
      DEVICE_ID,
      `${device.deviceId}`
    );
    deviceDetails.forEach((detail) => {
      if (detail.length >= 1) {
        device.profile = detail[0];
        device.model = detail[1];
      }
    });
  });
  return devicePairingsDistinct.sort(
    (a, b) => a.channelId < b.channelId ? -1 : a.channelId > b.channelId ? 1 : 0
  ).sort(
    (a, b) => a.timestamp < b.timestamp ? -1 : a.timestamp > b.timestamp ? 1 : 0
  );
}

// src/functions/progress/ProgressManager.ts
var ProgressManager = class {
  constructor(config, callbacks) {
    this.lastEmitTime = 0;
    this.startTime = 0;
    this.itemsProcessed = 0;
    this.totalItems = 0;
    this.config = { ...DEFAULT_PROGRESS_CONFIG, ...config };
    this.callbacks = callbacks || {};
    this.startTime = Date.now();
  }
  /**
   * Initialize progress tracking with total items count
   */
  initialize(totalItems) {
    this.totalItems = totalItems;
    this.itemsProcessed = 0;
    this.startTime = Date.now();
  }
  /**
   * Report progress for the current operation
   */
  async reportProgress(stage, message, itemsProcessed, operation) {
    if (!this.config.enabled) {
      return;
    }
    const now = Date.now();
    if (itemsProcessed !== void 0) {
      this.itemsProcessed = itemsProcessed;
    }
    if (now - this.lastEmitTime < this.config.throttleMs) {
      return;
    }
    const percentage = this.calculatePercentage();
    const metadata = this.buildMetadata(operation);
    const event = {
      stage,
      percentage,
      message,
      timestamp: now,
      metadata
    };
    await this.emitEvent(event, this.callbacks.onProgress);
    this.lastEmitTime = now;
  }
  /**
   * Report parsing start
   */
  async reportStart(message = "Starting log parsing") {
    if (!this.config.enabled) {
      return;
    }
    const event = {
      stage: "initialization" /* INITIALIZATION */,
      percentage: 0,
      message,
      timestamp: Date.now(),
      metadata: this.buildMetadata("start")
    };
    await this.emitEvent(event, this.callbacks.onStart);
    await this.emitEvent(event, this.callbacks.onProgress);
  }
  /**
   * Report parsing completion
   */
  async reportComplete(message = "Log parsing completed") {
    if (!this.config.enabled) {
      return;
    }
    const event = {
      stage: "complete" /* COMPLETE */,
      percentage: 100,
      message,
      timestamp: Date.now(),
      metadata: this.buildMetadata("complete")
    };
    await this.emitEvent(event, this.callbacks.onComplete);
    await this.emitEvent(event, this.callbacks.onProgress);
  }
  /**
   * Report an error (parsing can continue)
   */
  async reportError(message, error) {
    if (!this.config.enabled) {
      return;
    }
    const metadata = this.buildMetadata("error");
    if (error) {
      metadata.error = {
        name: error.name,
        message: error.message,
        stack: error.stack
      };
    }
    const event = {
      stage: "parsing" /* PARSING */,
      // Keep current stage
      percentage: this.calculatePercentage(),
      message,
      timestamp: Date.now(),
      metadata
    };
    await this.emitEvent(event, this.callbacks.onError);
    await this.emitEvent(event, this.callbacks.onProgress);
  }
  /**
   * Report a warning (parsing continues)
   */
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  async reportWarning(message, details) {
    if (!this.config.enabled) {
      return;
    }
    const metadata = this.buildMetadata("warning");
    if (details) {
      metadata.warning = details;
    }
    const event = {
      stage: "parsing" /* PARSING */,
      // Keep current stage
      percentage: this.calculatePercentage(),
      message,
      timestamp: Date.now(),
      metadata
    };
    await this.emitEvent(event, this.callbacks.onWarning);
    await this.emitEvent(event, this.callbacks.onProgress);
  }
  /**
   * Increment items processed count
   */
  incrementProgress(count2 = 1) {
    this.itemsProcessed += count2;
  }
  /**
   * Get current completion percentage
   */
  getPercentage() {
    return this.calculatePercentage();
  }
  /**
   * Calculate completion percentage
   */
  calculatePercentage() {
    if (this.totalItems === 0) {
      return 0;
    }
    return Math.min(
      100,
      Math.round(this.itemsProcessed / this.totalItems * 100)
    );
  }
  /**
   * Build metadata object for progress events
   */
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  buildMetadata(operation) {
    const metadata = {
      ...this.config.customMetadata || {}
    };
    if (operation) {
      metadata.operation = operation;
    }
    if (this.totalItems > 0) {
      metadata.itemsProcessed = this.itemsProcessed;
      metadata.totalItems = this.totalItems;
    }
    if (this.config.includeProcessingRate && this.itemsProcessed > 0) {
      const elapsedSeconds = (Date.now() - this.startTime) / 1e3;
      metadata.processingRate = Math.round(
        this.itemsProcessed / elapsedSeconds
      );
    }
    return metadata;
  }
  /**
   * Safely emit an event to a callback
   */
  async emitEvent(event, callback) {
    if (!callback) {
      return;
    }
    try {
      await Promise.race([
        callback(event),
        new Promise(
          (_, reject) => setTimeout(
            () => reject(new Error("Progress callback timeout")),
            5e3
          )
        )
      ]);
    } catch (error) {
      console.warn("Progress callback failed:", error);
    }
  }
};

// src/functions/extractor/getMatchSeries.ts
function getMatchSeries(input, extractor, isCounter = false, expressionSubstitutionKey = void 0, expressionSubstitutionValue = void 0) {
  const points = {};
  let expression = extractor.expression;
  if (expressionSubstitutionKey !== void 0 && expressionSubstitutionValue !== void 0) {
    const newSource = expression.source.replace(
      expressionSubstitutionKey,
      expressionSubstitutionValue
    );
    expression = new RegExp(newSource, expression.flags);
  }
  let i = 0;
  const j = input.length;
  while (i < j) {
    const match = expression.exec(input[i]);
    if (match !== null && (isCounter || match[extractor.matchIndex] !== null)) {
      const time = match[1];
      const value = isCounter ? 1 : parseInt(match[extractor.matchIndex], 10);
      if (time in points && isCounter) {
        points[time] = points[time] + value;
      } else {
        points[time] = value;
      }
    }
    i = i + 1;
  }
  return Object.keys(points).map((key) => [
    parseInt(key, 10),
    points[key]
  ]);
}

// src/functions/ant/parseRxFails.ts
function parseRxFails(input, channelId, seriesLabel, axisSeconds) {
  const rxFails = {
    samples: 0,
    failureRate: void 0,
    label: seriesLabel,
    columns: ["time", "value"],
    points: []
  };
  rxFails.points = getMatchSeries(
    input,
    Expressions.rxFailValue,
    true,
    CHANNEL_ID,
    `${channelId}`
  );
  const totalPoints = rxFails.points.length;
  rxFails.samples = rxFails.points.length;
  const totalPointsPossible = FOUR_HZ * axisSeconds.length;
  rxFails.failureRate = Math.round(totalPoints / totalPointsPossible / 1e-4) / 100;
  return rxFails;
}

// src/functions/ant/parseAntDisconnects.ts
function parseAntDisconnects(input) {
  const antSearches2 = {
    columns: ["time", "disconnects"],
    points: []
  };
  antSearches2.points = getMatchSeries(input, Expressions.antSearches, true);
  return antSearches2;
}

// src/functions/ant/parseAntFetTransferFails.ts
function parseAntFetTransferFails(input) {
  const antSearches2 = {
    columns: ["time", "fails"],
    points: []
  };
  antSearches2.points = getMatchSeries(
    input,
    Expressions.antFetTransferFails,
    true
  );
  return antSearches2;
}

// src/functions/network/parseWorldClockOffsets.ts
function parseWorldClockOffsets(input) {
  const result = {
    columns: ["time", "offset"],
    points: []
  };
  result.points = getMatchSeries(input, Expressions.worldClockOffset);
  return result;
}

// src/functions/format/timeAxis.ts
var COMPRESSION_THRESHOLD = 1e4;
function timeAxis(startTimestampMilliseconds, endTimestampMilliseconds, defaultValue = 0, step = MILLISECONDS_IN_A_SECOND) {
  const count2 = Math.floor((endTimestampMilliseconds - startTimestampMilliseconds) / step) + 1;
  if (count2 > COMPRESSION_THRESHOLD) {
    return {
      columns: ["time", "value"],
      compressed: {
        startTime: startTimestampMilliseconds,
        interval: step,
        count: count2
        // values omitted when all are zeros (defaultValue = 0)
        // Frontend can reconstruct: points = Array(count).fill(0).map((_, i) => [startTime + i * interval, 0])
      }
    };
  }
  const points = {};
  for (let i = startTimestampMilliseconds; i <= endTimestampMilliseconds; i += step) {
    points[i] = defaultValue;
  }
  return {
    columns: ["time", "value"],
    points: Object.keys(points).map((key) => [
      parseInt(key, 10),
      points[key]
    ])
  };
}

// src/functions/utils/arrayStats.ts
function extractColumnValues(points, columnIndex) {
  return points.map((point) => point[columnIndex]).filter(
    (value) => typeof value === "number" && !Number.isNaN(value)
  );
}
function min(values) {
  if (values.length === 0) {
    return void 0;
  }
  return Math.min(...values);
}
function max(values) {
  if (values.length === 0) {
    return void 0;
  }
  return Math.max(...values);
}
function avg(values) {
  if (values.length === 0) {
    return NaN;
  }
  return values.reduce((sum, value) => sum + value, 0) / values.length;
}
function percentile(values, p) {
  if (values.length === 0) {
    return NaN;
  }
  const sorted = [...values].sort((a, b) => a - b);
  const index = p / 100 * (sorted.length - 1);
  if (Number.isInteger(index)) {
    return sorted[index];
  }
  const lower = Math.floor(index);
  const upper = Math.ceil(index);
  const weight = index - lower;
  return sorted[lower] * (1 - weight) + sorted[upper] * weight;
}
function stdev(values) {
  if (values.length === 0) {
    return NaN;
  }
  const mean = avg(values);
  if (isNaN(mean)) {
    return NaN;
  }
  const squaredDiffs = values.map(
    (value) => Math.pow(value - mean, 2)
  );
  const variance = squaredDiffs.reduce((sum, value) => sum + value, 0) / squaredDiffs.length;
  return Math.sqrt(variance);
}
function calculateColumnStats(points, columnIndex) {
  const values = extractColumnValues(points, columnIndex);
  return {
    min: min(values),
    max: max(values),
    avg: avg(values),
    stdev: stdev(values),
    percentile: (p) => percentile(values, p)
  };
}

// src/functions/graphics/parseFps.ts
function parseFps(input) {
  const fps2 = {
    min: void 0,
    max: void 0,
    avg: NaN,
    pc1: NaN,
    stdev: NaN,
    samples: 0,
    vsync: false,
    columns: ["time", "fps"],
    points: []
  };
  fps2.points = getMatchSeries(input, Expressions.fpsValue);
  const fpsStats = calculateColumnStats(fps2.points, 1);
  fps2.min = fpsStats.min;
  fps2.max = fpsStats.max;
  fps2.avg = isNaN(fpsStats.avg) ? NaN : Math.round(fpsStats.avg);
  fps2.pc1 = isNaN(fpsStats.percentile(1)) ? NaN : Math.round(fpsStats.percentile(1));
  fps2.stdev = isNaN(fpsStats.stdev) ? NaN : Math.round(fpsStats.stdev);
  fps2.samples = fps2.points.length;
  fps2.vsync = false;
  return fps2;
}

// src/functions/network/parseToDataSeries.ts
function parseToDataSeries(input, extractor, columns = ["time", "errors"], isCounter = true) {
  const series = {
    columns,
    points: []
  };
  series.points = getMatchSeries(input, extractor, isCounter);
  return series;
}

// src/functions/network/parseNetworkUdpMetrics.ts
function parseNetworkUdpMetrics(input) {
  const dataSeries = {
    columns: ["time", "stc", "rxerror", "cts", "txerror"],
    points: [],
    minStc: void 0,
    maxStc: void 0,
    avgStc: NaN,
    minCts: void 0,
    maxCts: void 0,
    avgCts: NaN
  };
  let i = 0;
  const j = input.length;
  while (i < j) {
    const matches = Expressions.networkMetricsUDP.expression.exec(input[i]);
    if (matches !== null) {
      const timestamp2 = parseInt(matches[1], 10);
      const jsonString = matches[2];
      const nearestMinute = Math.round(timestamp2 / 60) * 60;
      const jsonStringClean = jsonString.toLowerCase().replace(/\s/g, "").replace(/([a-z]+):/g, '"$1":');
      const metric = JSON.parse(jsonStringClean);
      dataSeries.points.push([
        nearestMinute,
        metric.stcrx,
        metric.rxerror,
        metric.ctstx,
        metric.txerror
      ]);
    }
    i = i + 1;
  }
  const stcStats = calculateColumnStats(dataSeries.points, 1);
  const ctsStats = calculateColumnStats(dataSeries.points, 3);
  dataSeries.minStc = stcStats.min;
  dataSeries.maxStc = stcStats.max;
  dataSeries.avgStc = isNaN(stcStats.avg) ? NaN : Math.round(stcStats.avg);
  dataSeries.minCts = ctsStats.min;
  dataSeries.maxCts = ctsStats.max;
  dataSeries.avgCts = isNaN(ctsStats.avg) ? NaN : Math.round(ctsStats.avg);
  return dataSeries;
}

// src/functions/utils/mergePoints.ts
function mergePoints(A, B) {
  const result = {};
  A.forEach(([key, value]) => {
    result[key] = (result[key] || 0) + value;
  });
  B.forEach(([key, value]) => {
    result[key] = (result[key] || 0) + value;
  });
  return Object.entries(result).map(([key, value]) => [Number(key), value]);
}

// src/functions/network/parseNetwork.ts
function parseNetwork(input) {
  const curlErrors = parseToDataSeries(
    input,
    Expressions.networkErrorsCurl
  );
  const znetErrors = parseToDataSeries(
    input,
    Expressions.networkErrorsZnet
  );
  const errorsTcp = {
    columns: ["time", "errors"],
    points: mergePoints(curlErrors.points ?? [], znetErrors.points ?? []).sort(
      (a, b) => a[0] - b[0]
    )
  };
  const network = {
    disconnectsTcp: parseToDataSeries(
      input,
      Expressions.networkDisconnectsTCP,
      ["time", "disconnects"]
    ),
    connectionAttemptsUdp: parseToDataSeries(
      input,
      Expressions.networkUdpConnectionAttempt,
      ["time", "connection"]
    ),
    timeoutsTcp: parseToDataSeries(input, Expressions.networkTimeoutsTCP, [
      "time",
      "timeouts"
    ]),
    timeoutsUdp: parseToDataSeries(input, Expressions.networkTimeoutsUDP, [
      "time",
      "timeouts"
    ]),
    errorsTcp,
    disconnectsUdp: parseToDataSeries(
      input,
      Expressions.networkErrorsConnectionManager,
      ["time", "duration"],
      false
    ),
    errorsUdp: parseToDataSeries(input, Expressions.networkErrorsCtS, [
      "time",
      "errors"
    ]),
    metricsUdp: parseNetworkUdpMetrics(input)
  };
  return network;
}

// src/functions/ble/parseBleDisconnects.ts
function parseBleDisconnects(input) {
  const disconnectEvents = [];
  let lastUnpairTimestamp = null;
  const unpairWindow = 3e5;
  for (const line of input) {
    const unpairMatch = Expressions.bleUnpairAllDevices.expression.exec(line);
    if (unpairMatch !== null) {
      lastUnpairTimestamp = parseInt(unpairMatch[1], 10);
    }
  }
  for (const line of input) {
    let deviceName = null;
    let timestamp2 = null;
    const connectionStatusMatch = Expressions.bleDeviceConnectionStatus.expression.exec(line);
    if (connectionStatusMatch !== null) {
      timestamp2 = parseInt(connectionStatusMatch[1], 10);
      deviceName = connectionStatusMatch[2];
    }
    if (deviceName === null) {
      const disconnectErrorMatch = Expressions.bleDisconnectError.expression.exec(line);
      if (disconnectErrorMatch !== null) {
        timestamp2 = parseInt(disconnectErrorMatch[1], 10);
        deviceName = disconnectErrorMatch[2] ? disconnectErrorMatch[2].trim() : null;
      }
    }
    if (deviceName === null && timestamp2 === null) {
      const genericDisconnectMatch = Expressions.bleDisconnects.expression.exec(line);
      if (genericDisconnectMatch !== null) {
        timestamp2 = parseInt(genericDisconnectMatch[1], 10);
        deviceName = "Unknown Device";
      }
    }
    if (deviceName === null) {
      const ucsDisconnectMatch = Expressions.bleUcsDisconnected.expression.exec(line);
      if (ucsDisconnectMatch !== null) {
        timestamp2 = parseInt(ucsDisconnectMatch[1], 10);
        deviceName = "Unknown Device";
      }
    }
    if (deviceName !== null && timestamp2 !== null) {
      const isDeliberate = lastUnpairTimestamp !== null && timestamp2 >= lastUnpairTimestamp && timestamp2 <= lastUnpairTimestamp + unpairWindow;
      const existingEvent = disconnectEvents.find(
        (event) => event.timestamp === timestamp2 && event.deviceName === deviceName
      );
      if (existingEvent === void 0) {
        disconnectEvents.push({
          timestamp: timestamp2,
          deviceName,
          isDeliberate
        });
      }
    }
  }
  disconnectEvents.sort(
    (a, b) => a.timestamp - b.timestamp
  );
  const errorDisconnects = disconnectEvents.filter(
    (event) => !event.isDeliberate
  ).length;
  const deliberateDisconnects = disconnectEvents.filter(
    (event) => event.isDeliberate
  ).length;
  return {
    columns: ["timestamp", "deviceName", "isDeliberate"],
    points: disconnectEvents,
    summary: {
      totalDisconnects: disconnectEvents.length,
      errorDisconnects,
      deliberateDisconnects
    }
  };
}

// src/functions/ble/parseBleDevices.ts
function parseBleDevices(entries, extractor, pairingType) {
  const devicesByKey = /* @__PURE__ */ new Map();
  const deviceDetails = getMatchAllGroups(
    entries,
    extractor,
    true,
    true
  );
  deviceDetails.forEach((detail) => {
    if (detail.length >= 2) {
      const profile2 = detail[1];
      const model = detail[2];
      devicesByKey.set(`${profile2}-${model}`, {
        pairingType,
        channelId: 0,
        deviceId: 0,
        timestamp: parseInt(detail[0], 10),
        profile: detail[1],
        model: detail[2]
      });
    }
  });
  const devicesUnique = [...devicesByKey.values()];
  return devicesUnique.sort(
    (a, b) => a.profile < b.profile ? -1 : a.profile > b.profile ? 1 : 0
  );
}

// src/functions/network/parseLatencyThresholdTests.ts
function parseLatencyThresholdTests(input) {
  const dataSeries = {
    columns: ["time", "min", "avg", "max", "n"],
    points: []
  };
  let i = 0;
  const j = input.length;
  while (i < j) {
    const matches = Expressions.latencyThresholdTest.expression.exec(input[i]);
    if (matches !== null) {
      const timestamp2 = parseInt(matches[1], 10);
      const jsonString = matches[2];
      const nearestMinute = Math.round(timestamp2 / 60) * 60;
      const jsonStringClean = jsonString.toLowerCase().replace(/\s/g, "").replace(/\[/g, "{").replace(/\]/g, "}").replace(/([a-z]+):/g, '"$1":');
      const metric = JSON.parse(jsonStringClean);
      dataSeries.points.push([
        nearestMinute,
        metric.min,
        metric.avg,
        metric.max,
        metric.n
      ]);
    }
    i = i + 1;
  }
  return dataSeries;
}

// src/functions/ble/parseBleFtmsResends.ts
function parseBleFtmsResends(input) {
  const series = {
    columns: ["time", "value"],
    points: []
  };
  series.points = getMatchSeries(input, Expressions.bleFtmsResends, true);
  return series;
}

// src/functions/ble/parseBleFtmsTrainerResets.ts
function parseBleFtmsTrainerResets(input) {
  const series = {
    columns: ["time", "value"],
    points: []
  };
  series.points = getMatchSeries(input, Expressions.bleFtmsTrainerResets, true);
  return series;
}

// src/functions/companion/parseCompanionAppConnectionAttempts.ts
function parseCompanionAppConnectionAttempts(input) {
  const series = {
    columns: ["time", "value"],
    points: []
  };
  series.points = getMatchSeries(
    input,
    Expressions.companionAppConnectionAttempts,
    true
  );
  return series;
}

// src/functions/zp/parseZpDevices.ts
var ZpDeviceParser = class {
  /**
   * Parses ZP devices from an array of log lines using device assignment expressions
   */
  static parseZpDevices(logLines) {
    const devicesByKey = /* @__PURE__ */ new Map();
    let devicesUnique = [];
    const errors = [];
    try {
      const deviceDetails = getMatchAllGroups(
        logLines,
        Expressions.zpDeviceAssignment,
        true,
        true
      );
      deviceDetails.forEach((detail) => {
        if (detail.length >= 4) {
          const timestamp2 = detail[0];
          const profile2 = detail[1];
          const model = detail[2];
          const deviceIdHex = detail[3];
          if (profile2 && profile2.trim().toLowerCase() === "non-selected") {
            return;
          }
          let parsedDeviceId = 0;
          if (deviceIdHex && deviceIdHex.startsWith("0x")) {
            parsedDeviceId = parseInt(deviceIdHex, 16);
          }
          const key = `${profile2}-${model}`;
          const existing = devicesByKey.get(key);
          const parsedTimestamp = parseInt(timestamp2, 10);
          if (!existing || parsedTimestamp > existing.timestamp) {
            devicesByKey.set(key, {
              pairingType: 4 /* ZP_OVER_IP */,
              timestamp: parsedTimestamp,
              channelId: 0,
              // ZP devices don't use traditional channel IDs
              deviceId: parsedDeviceId,
              model: model.trim(),
              profile: profile2.trim(),
              zpMetadata: {
                stateChanges: []
              }
            });
          }
        }
      });
      devicesUnique = [...devicesByKey.values()];
    } catch (error) {
      errors.push(`Error parsing ZP devices: ${error}`);
    }
    return {
      devices: devicesUnique.sort(
        (a, b) => a.profile < b.profile ? -1 : a.profile > b.profile ? 1 : 0
      ),
      errors
    };
  }
  /**
   * Updates an existing device with additional ZP metadata
   */
  static updateDeviceMetadata(device, protocolVersion, systemVersion, hardwareVersion, stateChange) {
    const updatedDevice = { ...device };
    if (!updatedDevice.zpMetadata) {
      updatedDevice.zpMetadata = {
        protocolVersion,
        systemVersion,
        hardwareVersion,
        stateChanges: stateChange ? [stateChange] : []
      };
    } else {
      if (protocolVersion) {
        updatedDevice.zpMetadata.protocolVersion = protocolVersion;
      }
      if (systemVersion) {
        updatedDevice.zpMetadata.systemVersion = systemVersion;
      }
      if (hardwareVersion) {
        updatedDevice.zpMetadata.hardwareVersion = hardwareVersion;
      }
      if (stateChange) {
        if (!updatedDevice.zpMetadata.stateChanges) {
          updatedDevice.zpMetadata.stateChanges = [];
        }
        updatedDevice.zpMetadata.stateChanges.push(stateChange);
      }
    }
    return updatedDevice;
  }
  /**
   * Merges multiple ZP device arrays, removing duplicates and consolidating information
   */
  static mergeZpDevices(deviceArrays) {
    const deviceMap = /* @__PURE__ */ new Map();
    for (const devices of deviceArrays) {
      for (const device of devices) {
        if (device.pairingType !== 4 /* ZP_OVER_IP */) {
          continue;
        }
        const deviceKey = `${device.model}:${device.profile}`;
        const existingDevice = deviceMap.get(deviceKey);
        if (existingDevice) {
          const mergedDevice = device.timestamp > existingDevice.timestamp ? device : existingDevice;
          if (device.zpMetadata || existingDevice.zpMetadata) {
            mergedDevice.zpMetadata = {
              protocolVersion: device.zpMetadata?.protocolVersion || existingDevice.zpMetadata?.protocolVersion,
              systemVersion: device.zpMetadata?.systemVersion || existingDevice.zpMetadata?.systemVersion,
              hardwareVersion: device.zpMetadata?.hardwareVersion || existingDevice.zpMetadata?.hardwareVersion,
              stateChanges: [
                ...existingDevice.zpMetadata?.stateChanges || [],
                ...device.zpMetadata?.stateChanges || []
              ]
            };
          }
          deviceMap.set(deviceKey, mergedDevice);
        } else {
          deviceMap.set(deviceKey, device);
        }
      }
    }
    return Array.from(deviceMap.values());
  }
};

// src/functions/zp/parseZpErrors.ts
var ZpErrorParser = class {
  /**
   * Parses ZP errors from an array of log lines and generates time-series data
   */
  static parseZpErrors(logLines) {
    const errors = [];
    const parseErrors = [];
    const errorCounts = {
      ["timeout" /* TIMEOUT */]: 0,
      ["sync_failure" /* SYNC_FAILURE */]: 0,
      ["decryption_error" /* DECRYPTION_ERROR */]: 0,
      ["status_failure" /* STATUS_FAILURE */]: 0
    };
    for (const line of logLines) {
      try {
        const error = this.parseZpErrorFromLine(line);
        if (error) {
          errors.push(error);
          errorCounts[error.errorType]++;
        }
      } catch (parseError) {
        parseErrors.push(
          `Error parsing ZP error from line: ${line.substring(0, 100)}... - ${parseError}`
        );
      }
    }
    const timeSeries = this.generateTimeSeriesData(errors);
    return {
      errors,
      timeSeries,
      errorCounts,
      parseErrors
    };
  }
  /**
   * Parses a single ZP error from a log line
   */
  static parseZpErrorFromLine(line) {
    const errorTypes = [
      { type: "timeout" /* TIMEOUT */, pattern: Expressions.zpTimeout.expression },
      {
        type: "sync_failure" /* SYNC_FAILURE */,
        pattern: Expressions.zpSyncFailure.expression
      },
      {
        type: "decryption_error" /* DECRYPTION_ERROR */,
        pattern: Expressions.zpDecryptionError.expression
      },
      {
        type: "status_failure" /* STATUS_FAILURE */,
        pattern: Expressions.zpStatusFailure.expression
      }
    ];
    for (const { type, pattern } of errorTypes) {
      const match = line.match(pattern);
      if (match) {
        return this.createZpError(line, type, match);
      }
    }
    return null;
  }
  /**
   * Creates a ZpError object from a regex match
   */
  static createZpError(line, errorType, match) {
    try {
      const timestamp2 = parseInt(match[1], 10);
      const deviceName = match[2];
      if (isNaN(timestamp2)) {
        return null;
      }
      if (!deviceName || deviceName.trim().length === 0) {
        return null;
      }
      const metadata = this.extractErrorMetadata(
        line,
        errorType
      );
      return {
        timestamp: timestamp2,
        deviceName: deviceName.trim(),
        errorType,
        metadata
      };
    } catch {
      return null;
    }
  }
  /**
   * Extracts additional metadata from error lines
   */
  static extractErrorMetadata(line, errorType) {
    const metadata = {};
    const objectIdPattern = /object\s+(\d+)/i;
    const objectIdMatch = line.match(objectIdPattern);
    if (objectIdMatch) {
      metadata.objectId = parseInt(objectIdMatch[1], 10);
    }
    const attemptPattern = /attempt\s+(\d+)/i;
    const attemptMatch = line.match(attemptPattern);
    if (attemptMatch) {
      metadata.attempts = parseInt(attemptMatch[1], 10);
    }
    switch (errorType) {
      case "timeout" /* TIMEOUT */: {
        const timeoutPattern = /timeout.*?(\d+)ms/i;
        const timeoutMatch = line.match(timeoutPattern);
        if (timeoutMatch) {
          metadata.message = `Timeout after ${timeoutMatch[1]}ms`;
        }
        break;
      }
      case "sync_failure" /* SYNC_FAILURE */:
        if (line.toLowerCase().includes("retries exceeded")) {
          metadata.message = "Maximum retries exceeded";
        } else if (line.toLowerCase().includes("sequence mismatch")) {
          metadata.message = "Sequence number mismatch";
        }
        break;
      case "decryption_error" /* DECRYPTION_ERROR */:
        if (line.toLowerCase().includes("key")) {
          metadata.message = "Encryption key error";
        } else if (line.toLowerCase().includes("checksum")) {
          metadata.message = "Checksum validation failed";
        }
        break;
      case "status_failure" /* STATUS_FAILURE */:
        if (line.toLowerCase().includes("unavailable")) {
          metadata.message = "Device unavailable";
        } else if (line.toLowerCase().includes("busy")) {
          metadata.message = "Device busy";
        }
        break;
    }
    if (!metadata.message) {
      metadata.message = `${errorType} error occurred`;
    }
    return metadata;
  }
  /**
   * Generates time-series data structure matching existing pattern (like DataSeries)
   */
  static generateTimeSeriesData(errors) {
    if (errors.length === 0) {
      return {
        columns: ["timestamp", "count"],
        points: []
      };
    }
    const sortedErrors = [...errors].sort(
      (a, b) => a.timestamp - b.timestamp
    );
    const timeGroups = /* @__PURE__ */ new Map();
    for (const error of sortedErrors) {
      const count2 = timeGroups.get(error.timestamp) || 0;
      timeGroups.set(error.timestamp, count2 + 1);
    }
    const points = Array.from(timeGroups.entries()).sort(([a], [b]) => a - b).map(([timestamp2, count2]) => [timestamp2, count2]);
    return {
      columns: ["timestamp", "count"],
      points
    };
  }
  /**
   * Generates time-series data for a specific error type
   */
  static generateErrorTypeTimeSeries(errors, errorType) {
    const filteredErrors = errors.filter(
      (error) => error.errorType === errorType
    );
    return this.generateTimeSeriesData(filteredErrors);
  }
  /**
   * Generates time-series data for a specific device
   */
  static generateDeviceErrorTimeSeries(errors, deviceName) {
    const filteredErrors = errors.filter(
      (error) => error.deviceName === deviceName
    );
    return this.generateTimeSeriesData(filteredErrors);
  }
  /**
   * Groups errors by device name
   */
  static groupErrorsByDevice(errors) {
    const deviceGroups = /* @__PURE__ */ new Map();
    for (const error of errors) {
      const deviceErrors = deviceGroups.get(error.deviceName) || [];
      deviceErrors.push(error);
      deviceGroups.set(error.deviceName, deviceErrors);
    }
    return deviceGroups;
  }
  /**
   * Groups errors by error type
   */
  static groupErrorsByType(errors) {
    const typeGroups = /* @__PURE__ */ new Map();
    for (const error of errors) {
      const typeErrors = typeGroups.get(error.errorType) || [];
      typeErrors.push(error);
      typeGroups.set(error.errorType, typeErrors);
    }
    return typeGroups;
  }
  /**
   * Calculates error statistics for analysis
   */
  static calculateErrorStatistics(errors) {
    if (errors.length === 0) {
      return {
        totalErrors: 0,
        errorsByType: {
          ["timeout" /* TIMEOUT */]: 0,
          ["sync_failure" /* SYNC_FAILURE */]: 0,
          ["decryption_error" /* DECRYPTION_ERROR */]: 0,
          ["status_failure" /* STATUS_FAILURE */]: 0
        },
        errorsByDevice: /* @__PURE__ */ new Map(),
        errorRate: 0,
        timeSpan: 0
      };
    }
    const errorsByType = {
      ["timeout" /* TIMEOUT */]: 0,
      ["sync_failure" /* SYNC_FAILURE */]: 0,
      ["decryption_error" /* DECRYPTION_ERROR */]: 0,
      ["status_failure" /* STATUS_FAILURE */]: 0
    };
    const errorsByDevice = /* @__PURE__ */ new Map();
    for (const error of errors) {
      errorsByType[error.errorType]++;
      const deviceCount = errorsByDevice.get(error.deviceName) || 0;
      errorsByDevice.set(error.deviceName, deviceCount + 1);
    }
    const timestamps = errors.map((e) => e.timestamp).sort((a, b) => a - b);
    const timeSpan = timestamps[timestamps.length - 1] - timestamps[0];
    const errorRate = timeSpan > 0 ? errors.length / timeSpan * 6e4 : 0;
    return {
      totalErrors: errors.length,
      errorsByType,
      errorsByDevice,
      errorRate,
      timeSpan
    };
  }
  /**
   * Merges multiple ZP error arrays, removing duplicates
   */
  static mergeZpErrors(errorArrays) {
    const errorMap = /* @__PURE__ */ new Map();
    for (const errors of errorArrays) {
      for (const error of errors) {
        const key = `${error.timestamp}-${error.deviceName}-${error.errorType}`;
        if (!errorMap.has(key)) {
          errorMap.set(key, error);
        }
      }
    }
    return Array.from(errorMap.values()).sort(
      (a, b) => a.timestamp - b.timestamp
    );
  }
};

// src/functions/main/parseLog.ts
function getTimestampsFromDataSeries(dataSeries) {
  if (!dataSeries) {
    return [];
  }
  if (dataSeries.compressed) {
    const { startTime, interval, count: count2 } = dataSeries.compressed;
    const timestamps = [];
    for (let i = 0; i < count2; i++) {
      timestamps.push(startTime + i * interval);
    }
    return timestamps;
  }
  if (dataSeries.points) {
    return dataSeries.points.map((point) => point[0]);
  }
  return [];
}
function dataSeriesToPoints(dataSeries) {
  if (!dataSeries) {
    return [];
  }
  if (dataSeries.points) {
    return dataSeries.points;
  }
  if (dataSeries.compressed) {
    const { startTime, interval, count: count2, values } = dataSeries.compressed;
    const points = [];
    for (let i = 0; i < count2; i++) {
      const timestamp2 = startTime + i * interval;
      const value = values?.[i] ?? 0;
      points.push([timestamp2, value]);
    }
    return points;
  }
  return [];
}
function parseLog(log, id, options) {
  if (!options?.progress?.callbacks) {
    return parseLogSync(log, id);
  }
  return parseLogAsync(log, id, options);
}
function parseLogSync(log, id) {
  const logEntries = epochify(normalize(log));
  const mappedEntries = mapEntries(logEntries);
  const bleLines = mappedEntries.get(3 /* BLE */);
  const system = parseSystem(
    mappedEntries.get(8 /* OTHER */)
  );
  const session = parseSession(logEntries);
  session.antDevices = parseAntDevices(mappedEntries);
  session.bleDevicesNative = parseBleDevices(
    bleLines,
    Expressions.bleDeviceSelectedNative,
    1 /* BLE_NATIVE */
  );
  session.bleDevicesCompanion = parseBleDevices(
    bleLines,
    Expressions.bleDeviceSelectedCompanionApp,
    2 /* BLE_COMAPNION */
  );
  session.bleDevicesLan = parseBleDevices(
    bleLines,
    Expressions.bleDeviceSelectedLan,
    3 /* BLE_LAN */
  );
  const zpLines = mappedEntries.get(4 /* ZP_OVER_IP */);
  if (zpLines && zpLines.length > 0) {
    const zpDeviceResult = ZpDeviceParser.parseZpDevices(zpLines);
    session.zpDevices = zpDeviceResult.devices;
  } else {
    session.zpDevices = [];
  }
  const activities = parseActivities(
    logEntries,
    session.endTimestampMilliseconds
  );
  activities.forEach((activity) => {
    const logSlice = logEntries.slice(
      activity.logStartLineIndex,
      activity.logEndLineIndex
    );
    const mappedEntries2 = mapEntries(logSlice);
    const bleLines2 = mappedEntries2.get(3 /* BLE */);
    const ftmsLines = mappedEntries2.get(7 /* FTMS */);
    const antLines = mappedEntries2.get(0 /* ANT */);
    const netLines = mappedEntries2.get(5 /* NETWORK */);
    const zpLines2 = mappedEntries2.get(
      4 /* ZP_OVER_IP */
    );
    activity.xaxis = timeAxis(
      activity.startTimestampMilliseconds,
      activity.endTimestampMilliseconds,
      0,
      MILLISECONDS_IN_A_SECOND
    );
    activity.fps = parseFps(mappedEntries2.get(6 /* FPS */));
    activity.antDisconnects = parseAntDisconnects(antLines);
    activity.antFetTransferFails = parseAntFetTransferFails(antLines);
    if (session.antDevices !== void 0) {
      const uniqueChannelIds = [
        ...new Set(
          session.antDevices.map((item) => item.channelId)
        )
      ];
      const axisTimestamps = [
        ...new Set(getTimestampsFromDataSeries(activity.xaxis))
      ].map((timestamp2) => Math.round(timestamp2 / 1e3));
      uniqueChannelIds.forEach((channelId) => {
        let devices = session.antDevices.filter(
          (device) => {
            return device.channelId === channelId && axisTimestamps.includes(Math.round(device.timestamp / 1e3));
          }
        );
        if (devices.length === 0) {
          devices = session.antDevices;
        }
        const title = [];
        devices.filter((device) => {
          return device.channelId === channelId;
        }).forEach((device) => {
          const label = `${device.profile} - ${device.model}`;
          if (!title.includes(label)) {
            title.push(label);
          }
        });
        const seriesName = `Channel ${channelId} - ${title.join(", then ")}`;
        activity.antRxFailures.push(
          parseRxFails(
            mappedEntries2.get(0 /* ANT */),
            channelId,
            seriesName,
            dataSeriesToPoints(activity.xaxis)
          )
        );
      });
    }
    activity.bleDisconnects = parseBleDisconnects(bleLines2);
    activity.bleFtmsResends = parseBleFtmsResends(ftmsLines);
    activity.bleFtmsTrainerResets = parseBleFtmsTrainerResets(ftmsLines);
    const network = parseNetwork(netLines);
    activity.networkDisconnectsTcp = network.disconnectsTcp;
    activity.networkConnectionAttemptsUdp = network.connectionAttemptsUdp;
    activity.networkTimeoutsTcp = network.timeoutsTcp;
    activity.networkTimeoutsUdp = network.timeoutsUdp;
    activity.networkErrorsTcp = network.errorsTcp;
    activity.networkErrorsUdp = network.errorsUdp;
    activity.networkDisconnectsUdp = network.disconnectsUdp;
    activity.networkMetricsUdp = network.metricsUdp;
    activity.worldClockOffsets = parseWorldClockOffsets(netLines);
    activity.latencyTestFailures = parseLatencyThresholdTests(netLines);
    activity.companionAppConnectionAttempts = parseCompanionAppConnectionAttempts(netLines);
    if (zpLines2 && zpLines2.length > 0) {
      const zpErrorResult = ZpErrorParser.parseZpErrors(zpLines2);
      activity.zpErrors = zpErrorResult.timeSeries;
    }
  });
  activities.forEach((activity) => {
    const hasMeaningfulData = activity.fps?.points && activity.fps.points.length > 100 || // Has significant FPS data
    (activity.antDisconnects.points?.length ?? 0) > 0 || (activity.bleDisconnects.points?.length ?? 0) > 0 || (activity.networkDisconnectsUdp.points?.length ?? 0) > 0 || (activity.networkDisconnectsTcp.points?.length ?? 0) > 0 || (activity.networkErrorsUdp.points?.length ?? 0) > 0 || (activity.networkTimeoutsUdp.points?.length ?? 0) > 0;
    if (!hasMeaningfulData) {
      delete activity.xaxis;
    }
  });
  return { version: VERSION, id, session, system, activities };
}
async function parseLogAsync(log, id, options) {
  const progressManager = new ProgressManager(
    options?.progress?.config,
    options?.progress?.callbacks
  );
  await progressManager.reportStart("Initializing log parsing");
  try {
    await progressManager.reportProgress(
      "preprocessing" /* PREPROCESSING */,
      "Normalizing and processing log entries"
    );
    const logEntries = epochify(normalize(log));
    const mappedEntries = mapEntries(logEntries);
    const bleLines = mappedEntries.get(3 /* BLE */);
    await progressManager.reportProgress(
      "parsing" /* PARSING */,
      "Parsing system information and session data",
      1,
      "system_session"
    );
    const system = parseSystem(
      mappedEntries.get(8 /* OTHER */)
    );
    const session = parseSession(logEntries);
    await progressManager.reportProgress(
      "parsing" /* PARSING */,
      "Parsing device information",
      2,
      "devices"
    );
    session.antDevices = parseAntDevices(mappedEntries);
    session.bleDevicesNative = parseBleDevices(
      bleLines,
      Expressions.bleDeviceSelectedNative,
      1 /* BLE_NATIVE */
    );
    session.bleDevicesCompanion = parseBleDevices(
      bleLines,
      Expressions.bleDeviceSelectedCompanionApp,
      2 /* BLE_COMAPNION */
    );
    session.bleDevicesLan = parseBleDevices(
      bleLines,
      Expressions.bleDeviceSelectedLan,
      3 /* BLE_LAN */
    );
    const zpLines = mappedEntries.get(
      4 /* ZP_OVER_IP */
    );
    if (zpLines && zpLines.length > 0) {
      const zpDeviceResult = ZpDeviceParser.parseZpDevices(zpLines);
      session.zpDevices = zpDeviceResult.devices;
    } else {
      session.zpDevices = [];
    }
    await progressManager.reportProgress(
      "parsing" /* PARSING */,
      "Parsing activities",
      3,
      "activities"
    );
    const activities = parseActivities(
      logEntries,
      session.endTimestampMilliseconds
    );
    progressManager.initialize(activities.length);
    await progressManager.reportProgress(
      "analysis" /* ANALYSIS */,
      "Analyzing activity data",
      4,
      "activity_analysis"
    );
    for (let i = 0; i < activities.length; i++) {
      const activity = activities[i];
      await progressManager.reportProgress(
        "analysis" /* ANALYSIS */,
        `Processing activity ${i + 1} of ${activities.length}`,
        i,
        `activity_${i + 1}`
      );
      const logSlice = logEntries.slice(
        activity.logStartLineIndex,
        activity.logEndLineIndex
      );
      const mappedEntries2 = mapEntries(logSlice);
      const bleLines2 = mappedEntries2.get(3 /* BLE */);
      const ftmsLines = mappedEntries2.get(7 /* FTMS */);
      const antLines = mappedEntries2.get(0 /* ANT */);
      const netLines = mappedEntries2.get(
        5 /* NETWORK */
      );
      const zpLines2 = mappedEntries2.get(
        4 /* ZP_OVER_IP */
      );
      activity.xaxis = timeAxis(
        activity.startTimestampMilliseconds,
        activity.endTimestampMilliseconds,
        0,
        MILLISECONDS_IN_A_SECOND
      );
      activity.fps = parseFps(mappedEntries2.get(6 /* FPS */));
      activity.antDisconnects = parseAntDisconnects(antLines);
      activity.antFetTransferFails = parseAntFetTransferFails(antLines);
      if (session.antDevices !== void 0) {
        const uniqueChannelIds = [
          ...new Set(
            session.antDevices.map((item) => item.channelId)
          )
        ];
        const axisTimestamps = [
          ...new Set(getTimestampsFromDataSeries(activity.xaxis))
        ].map((timestamp2) => Math.round(timestamp2 / 1e3));
        uniqueChannelIds.forEach((channelId) => {
          let devices = session.antDevices.filter(
            (device) => {
              return device.channelId === channelId && axisTimestamps.includes(Math.round(device.timestamp / 1e3));
            }
          );
          if (devices.length === 0) {
            devices = session.antDevices;
          }
          const title = [];
          devices.filter((device) => {
            return device.channelId === channelId;
          }).forEach((device) => {
            const label = `${device.profile} - ${device.model}`;
            if (!title.includes(label)) {
              title.push(label);
            }
          });
          const seriesName = `Channel ${channelId} - ${title.join(", then ")}`;
          activity.antRxFailures.push(
            parseRxFails(
              mappedEntries2.get(0 /* ANT */),
              channelId,
              seriesName,
              dataSeriesToPoints(activity.xaxis)
            )
          );
        });
      }
      activity.bleDisconnects = parseBleDisconnects(bleLines2);
      activity.bleFtmsResends = parseBleFtmsResends(ftmsLines);
      activity.bleFtmsTrainerResets = parseBleFtmsTrainerResets(ftmsLines);
      const network = parseNetwork(netLines);
      activity.networkDisconnectsTcp = network.disconnectsTcp;
      activity.networkConnectionAttemptsUdp = network.connectionAttemptsUdp;
      activity.networkTimeoutsTcp = network.timeoutsTcp;
      activity.networkTimeoutsUdp = network.timeoutsUdp;
      activity.networkErrorsTcp = network.errorsTcp;
      activity.networkErrorsUdp = network.errorsUdp;
      activity.networkDisconnectsUdp = network.disconnectsUdp;
      activity.networkMetricsUdp = network.metricsUdp;
      activity.worldClockOffsets = parseWorldClockOffsets(netLines);
      activity.latencyTestFailures = parseLatencyThresholdTests(netLines);
      activity.companionAppConnectionAttempts = parseCompanionAppConnectionAttempts(netLines);
      if (zpLines2 && zpLines2.length > 0) {
        const zpErrorResult = ZpErrorParser.parseZpErrors(zpLines2);
        activity.zpErrors = zpErrorResult.timeSeries;
      }
      progressManager.incrementProgress();
    }
    activities.forEach((activity) => {
      const hasMeaningfulData = activity.fps?.points && activity.fps.points.length > 100 || (activity.antDisconnects.points?.length ?? 0) > 0 || (activity.bleDisconnects.points?.length ?? 0) > 0 || (activity.networkDisconnectsUdp.points?.length ?? 0) > 0 || (activity.networkDisconnectsTcp.points?.length ?? 0) > 0 || (activity.networkErrorsUdp.points?.length ?? 0) > 0 || (activity.networkTimeoutsUdp.points?.length ?? 0) > 0;
      if (!hasMeaningfulData) {
        delete activity.xaxis;
      }
    });
    await progressManager.reportProgress(
      "validation" /* VALIDATION */,
      "Finalizing report generation",
      activities.length,
      "finalization"
    );
    const report = { version: VERSION, id, session, system, activities };
    await progressManager.reportComplete("Log parsing completed successfully");
    return report;
  } catch (error) {
    await progressManager.reportError(
      `Parsing failed: ${error instanceof Error ? error.message : "Unknown error"}`,
      error instanceof Error ? error : void 0
    );
    throw error;
  }
}

// src/functions/summary/summarizeReport.ts
var MAX_ACTIVITIES = 10;
var LONG_UDP_DISCONNECT_SECONDS = 6;
function tidy(s) {
  return (s ?? "").replace(/\s+/g, " ").trim() || "unknown";
}
function count(series) {
  return series?.points?.length ?? 0;
}
function sumValues(series) {
  return (series?.points ?? []).reduce(
    (sum, p) => sum + p[1],
    0
  );
}
function minutes(seconds) {
  const m = Math.round(seconds / 60);
  return m >= 60 ? `${Math.floor(m / 60)} h ${m % 60} min` : `${m} min`;
}
function deviceList(devices) {
  if (!devices?.length) {
    return "none";
  }
  return devices.map((d) => `${tidy(d.profile)}: ${tidy(d.model)}`).join("; ");
}
function summarizeActivity(activity, index) {
  const lines = [
    "",
    `## Activity ${index}: ${tidy(activity.world)} (worldId ${activity.worldId})${activity.route ? `, route ${tidy(activity.route)}` : ""}, ${minutes(activity.durationSeconds)}`
  ];
  const fps2 = activity.fps;
  lines.push(
    fps2 && fps2.samples > 0 ? `- fps: avg ${fps2.avg}, min ${fps2.min ?? "?"}, max ${fps2.max ?? "?"}, 1% low ${fps2.pc1}, stdev ${fps2.stdev}, vsync ${fps2.vsync ? "on" : "off"} (${fps2.samples} samples)` : "- fps: no samples"
  );
  lines.push(
    `- antDisconnects (global ANT+ re-pairing events): ${count(activity.antDisconnects)}`
  );
  for (const rx of activity.antRxFailures ?? []) {
    lines.push(
      `- antRxFailures: ${tidy(rx.label)}: failureRate ${rx.failureRate ?? "?"}% (${rx.samples} samples)`
    );
  }
  lines.push(
    `- antFetTransferFails (trainer resistance message failures): ${count(activity.antFetTransferFails)}`
  );
  const ble2 = activity.bleDisconnects;
  lines.push(
    `- bleDisconnects: ${ble2?.summary.errorDisconnects ?? 0} error, ${ble2?.summary.deliberateDisconnects ?? 0} deliberate`
  );
  const byDevice = /* @__PURE__ */ new Map();
  for (const event of ble2?.points ?? []) {
    if (!event.isDeliberate) {
      byDevice.set(event.deviceName, (byDevice.get(event.deviceName) ?? 0) + 1);
    }
  }
  if (byDevice.size) {
    lines.push(
      `- bleDisconnects by device: ${[...byDevice].map(([name, n]) => `${tidy(name)} ${n}`).join("; ")}`
    );
  }
  lines.push(
    `- bleFtmsResends: ${count(activity.bleFtmsResends)}, bleFtmsTrainerResets: ${count(activity.bleFtmsTrainerResets)}`
  );
  if (activity.zpErrors) {
    lines.push(`- zpErrors (Zwift Play): ${count(activity.zpErrors)}`);
  }
  const udpDisconnectSeconds = (activity.networkDisconnectsUdp?.points ?? []).map((p) => p[1]);
  const longDisconnects = udpDisconnectSeconds.filter(
    (s) => s >= LONG_UDP_DISCONNECT_SECONDS
  );
  lines.push(
    `- networkDisconnectsUdp: ${udpDisconnectSeconds.length}` + (udpDisconnectSeconds.length ? ` (${longDisconnects.length} lasting ${LONG_UDP_DISCONNECT_SECONDS}s or more, totalling ${longDisconnects.reduce((a, b) => a + b, 0)}s; longest ${Math.max(...udpDisconnectSeconds)}s)` : "")
  );
  lines.push(
    `- networkTimeoutsUdp: ${count(activity.networkTimeoutsUdp)}, networkErrorsUdp: ${count(activity.networkErrorsUdp)} (${sumValues(activity.networkErrorsUdp)} errors), networkConnectionAttemptsUdp: ${count(activity.networkConnectionAttemptsUdp)}`
  );
  lines.push(
    `- networkTimeoutsTcp: ${count(activity.networkTimeoutsTcp)}, networkDisconnectsTcp: ${count(activity.networkDisconnectsTcp)}, networkErrorsTcp: ${count(activity.networkErrorsTcp)}`
  );
  const udp = activity.networkMetricsUdp;
  if (udp?.points?.length) {
    const rxErrors = Math.max(...udp.points.map((p) => p[2]));
    const txErrors = Math.max(...udp.points.map((p) => p[4]));
    lines.push(
      `- networkMetricsUdp: avgStc ${udp.avgStc} (server-to-client packets), avgCts ${udp.avgCts}, max rxerror ${rxErrors}, max txerror ${txErrors}`
    );
  }
  lines.push(`- latencyTestFailures: ${count(activity.latencyTestFailures)}`);
  const ge = activity.groupEventDetails;
  if (ge) {
    lines.push(
      `- group event: ${tidy(ge.groupName)} ${tidy(ge.subgroupName)}${ge.isLateJoin ? ", late join" : ""}`
    );
  }
  return lines;
}
function summarizeReport(report, diagnosticsUrl) {
  const { system, session } = report;
  const rides = report.activities.filter(
    (a) => a.worldId !== 0
  );
  const shown = rides.slice(-MAX_ACTIVITIES);
  const lines = [
    `Please diagnose my Zwift setup. Below is a summary of my Zwift log, produced by the Zwiftalizer parser. Read the diagnostic rules at ${diagnosticsUrl} and check every rule against this summary. Tell me, in plain language for a non-technical person, which problems apply to my setup and what to fix first. If you cannot open the link, say so rather than guessing.`,
    "",
    "## System",
    `- platform: ${tidy(system.platformName)}`,
    `- cpu: ${tidy(system.cpuVendor)} ${tidy(system.cpuName)}`,
    `- gpu: ${tidy(system.gpuRenderer)}`,
    `- system.ram: ${tidy(system.ram)}`,
    `- system.resolution: ${system.resolution ? `${system.resolution}p` : "unknown"}`,
    `- system.profile (graphics profile): ${tidy(system.profile)}`,
    "",
    "## Session",
    `- game version: ${tidy(session.gameVersion)}`,
    `- session length: ${minutes(session.durationInSeconds)}, loading time: ${tidy(session.loadingTime)}`,
    `- session.isVideoCaptureEnabled: ${session.isVideoCaptureEnabled ? "yes" : "no"}`,
    `- session.antDevices: ${deviceList(session.antDevices)}`,
    `- Bluetooth devices: ${deviceList(session.bleDevicesNative)}`,
    `- Bluetooth via Companion app: ${deviceList(session.bleDevicesCompanion)}`,
    `- Direct Connect / LAN devices: ${deviceList(session.bleDevicesLan)}`
  ];
  if (session.zpDevices?.length) {
    lines.push(`- Zwift Play devices: ${deviceList(session.zpDevices)}`);
  }
  if (!rides.length) {
    lines.push("", "No rides found in this log (only menus).");
  }
  if (rides.length > shown.length) {
    lines.push(
      "",
      `(${rides.length - shown.length} earlier activities omitted; showing the last ${shown.length}.)`
    );
  }
  shown.forEach((activity, i) => {
    lines.push(...summarizeActivity(activity, i + 1));
  });
  return `${lines.join("\n")}
`;
}
export {
  DEFAULT_PROGRESS_CONFIG,
  EntryType,
  ProgressStage,
  epochify,
  mapEntries,
  normalize,
  parseActivities,
  parseAntDevices,
  parseLog,
  parseSession,
  parseSystem,
  summarizeReport
};
