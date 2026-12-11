export const VERSION: string = "2.2";

export const MILLISECONDS_IN_A_SECOND: number = 1000;
export const MAX_ANT_CHANNELS: number = 4;
/* export const MAX_MANUFACTURER_ID:number = 273; */
export const MAX_MANUFACTURER_ID: number = 253;

export const BASIC_DEVICE: number = 0;
export const POWER_METER_DEVICE: number = 1;
export const SMART_TRAINER_DEVICE: number = 2;
export const SMART_BIKE: number = 3;

// known smart trainer manufacturers
export const WAHOO_MANUFACTURER_ID: number = 32;
export const TACX_MANUFACTURER_ID: number = 89;
export const ELITE_MANUFACTURER_ID: number = 86;
export const BKOOL_MANUFACTURER_ID: number = 67;
export const WATTBIKE_MANUFACTURER_ID: number = 73;
export const KURT_MANUFACTURER_ID: number = 199; /* I made this up, there is no ID for Kurt in the ANT+ registry */
export const SRM_MANUFACTURER_ID: number = 6;
export const QUARQ_MANUFACTURER_ID: number = 7;
export const SARIS_MANUFACTURER_ID: number = 9;
export const PIONEER_MANUFACTURER_ID: number = 48;
export const FOUREYES_MANUFACTURER_ID: number = 51;
export const ROTOR_MANUFACTURER_ID: number = 60;
export const STAGES_MANUFACTURER_ID: number = 69;
export const LOOK_MANUFACTURER_ID: number = 99;
export const GARMIN_MANUFACTURER_ID: number = 1;
export const WATTTEAM_MANUFACTURER_ID: number = 261;
export const FAVERO_MANUFACTURER_ID: number = 263;
export const SAXONAR_MANUFACTURER_ID: number = 29;
export const WAHOO_KICKR_MODEL_ID: number = 1;
export const WAHOO_KICKR_SNAP_MODEL_ID: number = 16;

// these are to try and identify ant+ powersources that are NOT also smart trainers
// SARIS_MANUFACTURER_ID is the odd one out
export const POWERMETER_MANUFACTURERS: number[] = [
  SRM_MANUFACTURER_ID,
  QUARQ_MANUFACTURER_ID,
  SARIS_MANUFACTURER_ID,
  PIONEER_MANUFACTURER_ID,
  FOUREYES_MANUFACTURER_ID,
  FAVERO_MANUFACTURER_ID,
  ROTOR_MANUFACTURER_ID,
  STAGES_MANUFACTURER_ID,
  LOOK_MANUFACTURER_ID,
  GARMIN_MANUFACTURER_ID,
  WATTTEAM_MANUFACTURER_ID,
  WAHOO_MANUFACTURER_ID,
  SAXONAR_MANUFACTURER_ID,
];

export const CYCLEOPS_HAMMER_MODEL_ID: number = 320;
export const CYCLEOPS_MAGNUS_MODEL_ID: number = 328;

// SARIS makes both CycleOps and PowerTap products so
// this collection is to try and tell them apart
// These are the most common, current powertap models

export const POWERTAP_C1_MODEL_ID: number = 272;
export const POWERTAP_P1_MODEL_ID: number = 288;
export const POWERTAP_G3_MODEL_ID: number = 4096;

export const POWERTAP_MODELS: number[] = [
  POWERTAP_C1_MODEL_ID,
  POWERTAP_P1_MODEL_ID,
  POWERTAP_G3_MODEL_ID,
];

export const CYCLEOPS_TRAINER_MODELS: number[] = [
  CYCLEOPS_HAMMER_MODEL_ID,
  CYCLEOPS_MAGNUS_MODEL_ID,
];

export const SMART_TRAINER_MANUFACTURERS: number[] = [
  WAHOO_MANUFACTURER_ID,
  TACX_MANUFACTURER_ID,
  ELITE_MANUFACTURER_ID,
  BKOOL_MANUFACTURER_ID,
  SARIS_MANUFACTURER_ID,
  WATTBIKE_MANUFACTURER_ID,
  KURT_MANUFACTURER_ID,
];

export const ANT_AVERAGES_WINDOW_IN_SEC: number = 3;

// Speed/Cadence sensor can transmit at these rates
//
// 1. 8102 counts (~4.04Hz, 4 messages/second)
// 2. 16204 counts (~2.02Hz, 2 messages/second)
// 3. 32408 counts (~1.01Hz, 1 message/second)
//
// Ref.
// D00001163_-_ANT+_Device_Profile_-_Bicycle_Speed_and_Cadence_2.0.pdf
// Page 29

// ANT+ Powermeter
// Data is transmitted from the bike power sensor every 8182/32768 seconds
// (approximately 4.00 Hz)
//
// Ref.
//
// D00001086_-_ANT+_Device_Profile_-_Bicycle_Power_-_Rev4.2.pdf
// Page 19

export const TWO_HZ: number = 2.0;
export const FOUR_HZ: number = 4.0;
export const EIGHT_HZ: number = 8.0;

export const TACX_NEO_V1: number = 1;
export const TACX_NEO_V2: number = 2800;
export const TACX_NEO_MODEL_IDS: number[] = [TACX_NEO_V1, TACX_NEO_V2];

export const UNKNOWN: string = "Unknown";

export const DATE_TIME_FORMAT_LOG: string = "HH:mm:ss YYYY-MM-DD";

export const CONST_VALUE_COLUMN: string = "value";

export const TEST_TIMEZONE_OFFSET: number = -480;

export const FPS_VSYNC_STDEV_THRESHOLD: number = 5;
