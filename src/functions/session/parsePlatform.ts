import { UNKNOWN } from "../../constants";
import { Expressions } from "../extractor/expressions";
import { PlatformType } from "../../types/platforms";
import getMatch from "../extractor/getMatch";

function parsePlatform(
  input: string[],
): [string | undefined, PlatformType | undefined] {
  const platformString: string | undefined = getMatch(
    input,
    Expressions.platform,
  ) as string;

  if (platformString === undefined) {
    return [UNKNOWN, undefined];
  }

  const lowerPlatformString: string = platformString.toLowerCase();

  if (lowerPlatformString === "pc") {
    return [platformString, PlatformType.PC];
  }

  if (lowerPlatformString.includes("mac")) {
    return [platformString, PlatformType.MAC];
  }

  if (
    lowerPlatformString.includes("android") ||
    lowerPlatformString.includes("samsung")
  ) {
    return [platformString, PlatformType.ANDROID];
  }

  if (
    lowerPlatformString.includes("iphone") ||
    lowerPlatformString.includes("ipad") ||
    lowerPlatformString.includes("ipod")
  ) {
    return [platformString, PlatformType.IOS];
  }

  return [platformString, undefined];
}

export { parsePlatform };
