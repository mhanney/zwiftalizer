import { EntryType } from "../../types/entryType";

/**
 * Optimized entry type detection using compiled regex patterns
 * and early exit strategy for better performance
 */

// Pre-compile all regex patterns for better performance
// eslint-disable-next-line @typescript-eslint/typedef
const REGEX_PATTERNS = {
  antDevicePairing:
    /^\[[^\]]*\]\s+?(\[?ANT\]?|\[?ANT_IMPORTANT\]?)\s*:?\s*pairing\s+?deviceid\s\d*\s+?to\s+?channel\s+?\d.*$/i,
  antDeviceModel: /^\[[^\]]*\]\s+?\[?ANT\s*:?\s*\]?\s*did\s+?\d*\s+?mfg.*$/i,
  antLine:
    /^\[[^\]]*\]\s+((\[ant\]|\[ant_important\]|ant|calibration).*|(.*\[ant\]))$/i,
  bleLine:
    /^\[[^\]]*\](?!.*\b(?:unable)\b).*(\bble\b|\bbleDevice\b|\bble\s\(zc\)|\bble\s\(lan\)|\(ble\)|\[BLE\]).*$/i,
  netLine:
    /^\[[^\]]*\]\s+?(?:(?!INFO LEVEL|ERROR LEVEL|DISCONNECT ERROR|WARNING LEVEL).)*?\[?(info|warn|error|znet|connectionmanager)\]?\s?.*$/i,
  fpsLine: /^\[[^\]]*\]\s+?\[?[^:]*\]?\s*fps\s+?.*$/i,
  ftmsLine: /^\[[^\]]*\]\s+?\[?ftms\]?\s+?.*$/i,
  zpProtocol: /^\[([^\]]*)\]\s+?\[ZwiftProtocol\]\s+(.*)$/i,
  zpBleConfig:
    /^\[([^\]]*)\]\s+?\[BLE\]\s+Device\s+use\s+(\d+)\s+for\s+"([^"]+)"\s+configured\s+for\s+Zwift\s+Protocol.*$/i,
  zpDeviceAssignment:
    /^\[([^\]]*)\]\s+([^:]+):\s+([^(]+)\s+\(([^)]+)\)\s+\[ZP_OVER_IP\]$/i,
};

// Optimize common patterns that can be detected with simple string operations
// eslint-disable-next-line @typescript-eslint/typedef
const FAST_PATTERNS = {
  // Look for common substrings first before regex
  ant: ["[ant]", "[ant_important]", "ant:", "ant  :", "ant ", "calibration"],
  ble: ["ble", "[BLE]", "ble (zc)", "ble (lan)"],
  fps: ["fps"],
  ftms: ["ftms"],
  pairing: ["pairing deviceid"],
  deviceModel: ["did ", " mfg "],
  zpProtocol: ["[ZwiftProtocol]"],
  zpConfig: ["configured for Zwift Protocol"],
  zpDeviceAssignment: ["[ZP_OVER_IP]"],
};

export default function getEntryType(input: string): EntryType {
  // Early return for empty or invalid input
  if (!input || input.length < 10) {
    return EntryType.OTHER;
  }

  // Convert to lowercase once for fast string matching
  const lowerInput: string = input.toLowerCase();

  // PRIORITY 1: Check for ZwiftProtocol lines first (highest priority)
  if (lowerInput.includes("[zwiftprotocol]")) {
    if (REGEX_PATTERNS.zpProtocol.test(input)) {
      return EntryType.ZP_OVER_IP;
    }
  }

  // PRIORITY 2: Check for BLE+ZP configuration lines (hybrid BLE/ZP)
  if (lowerInput.includes("configured for zwift protocol")) {
    if (REGEX_PATTERNS.zpBleConfig.test(input)) {
      return EntryType.ZP_OVER_IP;
    }
  }

  // PRIORITY 3: Check for ZP device assignment lines
  if (lowerInput.includes("[zp_over_ip]")) {
    if (REGEX_PATTERNS.zpDeviceAssignment.test(input)) {
      return EntryType.ZP_OVER_IP;
    }
  }

  // Fast path: Check for ANT device pairing first (most specific)
  if (lowerInput.includes("pairing deviceid")) {
    if (REGEX_PATTERNS.antDevicePairing.test(input)) {
      return EntryType.ANT_DEVICE_PAIRINGS;
    }
  }

  // Fast path: Check for ANT device model
  if (lowerInput.includes("did ") && lowerInput.includes(" mfg ")) {
    if (REGEX_PATTERNS.antDeviceModel.test(input)) {
      return EntryType.ANT_DEVICE_MODEL;
    }
  }

  // Fast path: Check for ANT entries
  for (const pattern of FAST_PATTERNS.ant) {
    if (lowerInput.includes(pattern)) {
      if (REGEX_PATTERNS.antLine.test(input)) {
        return EntryType.ANT;
      }
      break;
    }
  }

  // Fast path: Check for BLE entries
  for (const pattern of FAST_PATTERNS.ble) {
    if (lowerInput.includes(pattern)) {
      if (REGEX_PATTERNS.bleLine.test(input)) {
        return EntryType.BLE;
      }
      break;
    }
  }

  // Fast path: Check for FPS entries
  if (lowerInput.includes("fps")) {
    if (REGEX_PATTERNS.fpsLine.test(input)) {
      return EntryType.FPS;
    }
  }

  // Fast path: Check for FTMS entries
  if (lowerInput.includes("ftms")) {
    if (REGEX_PATTERNS.ftmsLine.test(input)) {
      return EntryType.FTMS;
    }
  }

  // Network entries are more complex, use regex directly
  // Check for common network keywords first
  if (
    lowerInput.includes("info") ||
    lowerInput.includes("warn") ||
    lowerInput.includes("error") ||
    lowerInput.includes("znet") ||
    lowerInput.includes("connectionmanager")
  ) {
    if (REGEX_PATTERNS.netLine.test(input)) {
      return EntryType.NETWORK;
    }
  }

  return EntryType.OTHER;
}
