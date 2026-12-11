/** The bucket a log line is sorted into. See getEntryType for the rules. */
enum EntryType {
  ANT,
  ANT_DEVICE_PAIRINGS,
  BLE,
  ZP_OVER_IP,
  NETWORK,
  FPS,
  FTMS,
  OTHER,
}

/** Log lines grouped by bucket; every bucket is present, possibly empty. */
type MappedEntries = Record<EntryType, string[]>;

export { EntryType, MappedEntries };
