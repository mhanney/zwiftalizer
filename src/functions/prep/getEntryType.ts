import { EntryType } from "../../types/entryType";

interface Rule {
  type: EntryType;
  pattern: RegExp;
}

/**
 * A line goes into the bucket of the first rule it matches, so order matters.
 * Each parser reads only its own bucket (see parseLog), so a rule that is too
 * broad hides lines from the parsers further down.
 *
 * Every line starts with a "[timestamp]" prefix.
 */
const RULES: Rule[] = [
  // Device paired using Zwift Protocol over the network:
  //   Power: KICKR CORE 1A2B (0x1A2B3C4D) [ZP_OVER_IP]
  {
    type: EntryType.ZP_OVER_IP,
    pattern: /^\[[^\]]*\]\s+[^:]+:\s+[^(]+\s+\([^)]+\)\s+\[ZP_OVER_IP\]$/i,
  },
  // ANT+ pairing, before the general ANT rule so parseAntDevices can find it:
  //   [ANT] Pairing deviceID 12345 to channel 1
  {
    type: EntryType.ANT_DEVICE_PAIRINGS,
    pattern:
      /^\[[^\]]*\]\s+(?:\[?ANT\]?|\[?ANT_IMPORTANT\]?)\s*:?\s*pairing\s+deviceid\s\d*\s+to\s+channel\s+\d/i,
  },
  // Anything else from ANT+. Newer logs prefix "[ANT]", older ones "ANT  :",
  // and paired-device lines end with "[ANT]".
  {
    type: EntryType.ANT,
    pattern: /^\[[^\]]*\]\s+(?:\[?ant(?:_important)?\b|calibration)|\[ant\]$/i,
  },
  // Bluetooth, including "[BLE (ZC)]" (Companion app) and "[BLE (LAN)]".
  // Lines containing "unable" have always been left out of this bucket.
  {
    type: EntryType.BLE,
    pattern:
      /^\[[^\]]*\](?!.*\bunable\b).*(?:\bble\b|\bbleDevice\b|\(ble\)|\[BLE\])/i,
  },
  //   FPS 60.1, 1, 2, 3
  {
    type: EntryType.FPS,
    pattern: /^\[[^\]]*\]\s+\[?[^:]*\]?\s*fps\s/i,
  },
  //   [FTMS] Resending last request
  {
    type: EntryType.FTMS,
    pattern: /^\[[^\]]*\]\s+\[?ftms\]?\s/i,
  },
  // Despite the name, this is every remaining line that mentions a log level
  // or the network client: "NETCLIENT:[INFO] ...", "INFO LEVEL: ...",
  // "[ZNet] ...", "ConnectionManager: ...". The network parsers pick out the
  // lines they want with their own patterns.
  {
    type: EntryType.NETWORK,
    pattern:
      /^\[[^\]]*\]\s+(?:(?!DISCONNECT ERROR).)*?(?:info|warn|error|znet|connectionmanager)/i,
  },
];

/** The bucket a log line belongs to; OTHER if no rule matches. */
export default function getEntryType(line: string): EntryType {
  for (const rule of RULES) {
    if (rule.pattern.test(line)) {
      return rule.type;
    }
  }
  return EntryType.OTHER;
}
