export const VERSION: string = "2.2";

export const MILLISECONDS_IN_A_SECOND: number = 1000;
export const MAX_ANT_CHANNELS: number = 4;

// ANT+ power meters and trainers transmit every 8182/32768 seconds, about 4 Hz.
// Ref. D00001086 ANT+ Device Profile, Bicycle Power, Rev 4.2, page 19.
//
// Speed/cadence sensors can transmit at about 4, 2 or 1 Hz.
// Ref. D00001163 ANT+ Device Profile, Bicycle Speed and Cadence 2.0, page 29.
export const FOUR_HZ: number = 4.0;

export const UNKNOWN: string = "Unknown";
