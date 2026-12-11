import { EntryType, MappedEntries } from "../../types/entryType";
import getEntryType from "./getEntryType";

/** Sorts log lines into buckets by type, keeping their order. */
export default function mapEntries(entries: string[]): MappedEntries {
  const mapped: MappedEntries = {
    [EntryType.ANT]: [],
    [EntryType.ANT_DEVICE_PAIRINGS]: [],
    [EntryType.BLE]: [],
    [EntryType.ZP_OVER_IP]: [],
    [EntryType.NETWORK]: [],
    [EntryType.FPS]: [],
    [EntryType.FTMS]: [],
    [EntryType.OTHER]: [],
  };

  for (const entry of entries) {
    mapped[getEntryType(entry)].push(entry);
  }

  return mapped;
}
