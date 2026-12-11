interface BleDisconnectEvent {
  timestamp: number;
  deviceName: string;
  isDeliberate: boolean; // true if disconnect occurred after UnpairAllPairedDevices command
}

interface BleDisconnectSeries {
  columns: string[];
  points: BleDisconnectEvent[];
  summary: {
    totalDisconnects: number;
    errorDisconnects: number;
    deliberateDisconnects: number;
  };
}

export { BleDisconnectEvent, BleDisconnectSeries };
