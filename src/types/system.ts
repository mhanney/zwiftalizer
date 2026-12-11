import { PlatformType } from "./platforms";

interface System {
  device: string | undefined;
  platformType: PlatformType | undefined;
  platformName: string | undefined;
  cpuVendor: string | undefined;
  cpuName: string | undefined;
  gpuVendor: string | undefined;
  gpuRenderer: string | undefined;
  gfxVendorMatchFound: boolean;
  gfxVendorMatch: string | undefined;
  ram: string | undefined;
  resolution: string | undefined;
  profile: string | undefined;
  shadowResolution: string | undefined;
  openGlMajor: string | undefined;
  openGlMinor: string | undefined;
}

export { System };
