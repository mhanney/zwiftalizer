import getMatch from "../extractor/getMatch";
import { Expressions } from "../extractor/expressions";
import { System } from "../../types/system";
import titleCase from "../format/titleCase";
import cleanString from "../format/cleanString";
import { UNKNOWN } from "../../constants";
import { PlatformTypeNames, PlatformType } from "../../types/platforms";
import { parsePlatform } from "../session/parsePlatform";
import cleanCpuVendor from "../format/cleanCpuVendor";
import { correctRamAmount } from "../format/correctRamAmount";

function parseSystem(input: string[]): System {
  const system: System = {
    device: undefined,
    platformType: undefined,
    platformName: undefined,
    cpuVendor: undefined,
    cpuName: undefined,
    gpuVendor: undefined,
    gpuRenderer: undefined,
    ram: undefined,
    openGlMajor: undefined,
    openGlMinor: undefined,
    resolution: undefined,
    profile: undefined,
    shadowResolution: undefined,
    gfxVendorMatch: undefined,
    gfxVendorMatchFound: false,
  };

  system.cpuVendor = titleCase(
    cleanCpuVendor(
      cleanString(getMatch(input, Expressions.cpuVendor) as string),
    ),
  );
  system.cpuName = cleanString(getMatch(input, Expressions.cpuName) as string);
  system.gpuVendor = titleCase(
    cleanString(getMatch(input, Expressions.gpuVendor) as string),
  );

  system.resolution = getMatch(input, Expressions.resolution, true) as string;
  system.profile = getMatch(input, Expressions.profile) as string;
  system.shadowResolution = getMatch(
    input,
    Expressions.shadowResolution,
  ) as string;
  system.openGlMajor = getMatch(input, Expressions.openGlMajor) as string;
  system.openGlMinor = getMatch(input, Expressions.openGlMinor) as string;

  const [device, platformType] = parsePlatform(input);
  system.device = device;
  system.platformType = platformType;

  if (system.platformType !== undefined) {
    system.platformName = PlatformTypeNames.get(system.platformType);
  } else {
    system.platformName = UNKNOWN;
  }

  const ram: string = getMatch(input, Expressions.ram) as string;

  // 2023-10-24 PC is currently reporting RAM as xxxxGB when it should be xxxxMB or xgb
  if (system.platformName === PlatformTypeNames.get(PlatformType.PC)) {
    system.ram = correctRamAmount(ram);
  } else {
    system.ram = ram;
  }

  const gfxVendorMatch: string | undefined = getMatch(
    input,
    Expressions.gfxVendorMatch,
  ) as string;

  if (gfxVendorMatch !== UNKNOWN) {
    system.gfxVendorMatch = titleCase(cleanString(gfxVendorMatch as string));
    system.gfxVendorMatchFound = true;
  }

  const gpuRenderer: string | undefined = getMatch(
    input,
    Expressions.gpuRenderer,
  ) as string;

  if (gpuRenderer === undefined || gpuRenderer === UNKNOWN) {
    system.gpuRenderer = system.gfxVendorMatch;
  } else if (gpuRenderer.lastIndexOf("/") > 0) {
    system.gpuRenderer = cleanString(gpuRenderer.split("/")[0]);
  } else {
    system.gpuRenderer = cleanString(gpuRenderer);
  }

  // fixups for iPhone and iPad
  if (system.cpuVendor === titleCase(cleanString(UNKNOWN))) {
    system.cpuVendor = system.gpuVendor;
  }

  if (
    (system.cpuName === titleCase(cleanString(UNKNOWN)) ||
      system.cpuName === "") &&
    system.gfxVendorMatch !== undefined
  ) {
    system.cpuName = system.gfxVendorMatch;
  } else if (
    system.cpuName === titleCase(cleanString(UNKNOWN)) ||
    system.cpuName === ""
  ) {
    system.cpuName = titleCase(cleanString(UNKNOWN));
  }

  return system;
}

export { parseSystem };
