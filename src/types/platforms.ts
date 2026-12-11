enum PlatformType {
  PC = 0,
  MAC,
  ANDROID = 3,
  IOS = 4,
  ATV = 5,
}

const PlatformTypeNames: Map<PlatformType, string> = new Map<
  PlatformType,
  string
>([
  [PlatformType.PC, "PC"],
  [PlatformType.MAC, "Mac"],
  [PlatformType.ANDROID, "Android"],
  [PlatformType.IOS, "iOS"],
  [PlatformType.ATV, "tvOS"],
]);

export { PlatformType, PlatformTypeNames };
