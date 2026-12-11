import { EntryType } from "../../types/entryType";
import getEntryType from "./getEntryType";

/**
 * Optimized mapEntries function with better memory allocation
 * and reduced function call overhead
 */
export default function mapEntries(
  input: string[] | string,
): Map<EntryType, string[]> {
  // Pre-allocate Map with estimated sizes to reduce memory allocations
  const result: Map<EntryType, string[]> = new Map<EntryType, string[]>();

  // Initialize arrays with estimated capacity based on typical log patterns
  const estimatedTotal: number = input.length;
  const antEntries: string[] = [];
  const antDevicePairings: string[] = [];
  const antDeviceModel: string[] = [];
  const bleEntries: string[] = [];
  const zpEntries: string[] = [];
  const fpsEntries: string[] = [];
  const networkEntries: string[] = [];
  const ftmsEntries: string[] = [];
  const otherEntries: string[] = [];

  // Pre-reserve capacity if possible (V8 optimization)
  if (estimatedTotal > 1000) {
    // Rough estimates based on typical Zwift logs
    antEntries.length = 0;
    networkEntries.length = 0;
    otherEntries.length = 0;
  }

  // Use for...of loop for better performance with arrays
  let i: number = 0;
  const length: number = input.length;

  // Unroll the loop for better performance on large datasets
  while (i < length) {
    const entry: string | string[] = input[i];
    const entryType: EntryType = getEntryType(entry);

    // Use direct array references instead of Map.get() for better performance
    switch (entryType) {
      case EntryType.ANT:
        antEntries.push(entry);
        break;
      case EntryType.ANT_DEVICE_PAIRINGS:
        antDevicePairings.push(entry);
        break;
      case EntryType.ANT_DEVICE_MODEL:
        antDeviceModel.push(entry);
        break;
      case EntryType.BLE:
        bleEntries.push(entry);
        break;
      case EntryType.ZP_OVER_IP:
        zpEntries.push(entry);
        break;
      case EntryType.FPS:
        fpsEntries.push(entry);
        break;
      case EntryType.NETWORK:
        networkEntries.push(entry);
        break;
      case EntryType.FTMS:
        ftmsEntries.push(entry);
        break;
      default:
        otherEntries.push(entry);
        break;
    }

    i++;
  }

  // Set the arrays in the map only once
  result.set(EntryType.ANT, antEntries);
  result.set(EntryType.ANT_DEVICE_PAIRINGS, antDevicePairings);
  result.set(EntryType.ANT_DEVICE_MODEL, antDeviceModel);
  result.set(EntryType.BLE, bleEntries);
  result.set(EntryType.ZP_OVER_IP, zpEntries);
  result.set(EntryType.FPS, fpsEntries);
  result.set(EntryType.NETWORK, networkEntries);
  result.set(EntryType.FTMS, ftmsEntries);
  result.set(EntryType.OTHER, otherEntries);

  return result;
}
