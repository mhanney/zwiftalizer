import { parsePlatform } from "./parsePlatform";
import { PlatformType } from "../../types/platforms";
import { UNKNOWN } from "../../constants";

describe("parse platform device", () => {
  it("should get android", (done) => {
    const entry: string = "[7:14:50] device  : android";
    const [device, actual] = parsePlatform([entry]);
    expect(device).toBe("android");
    expect(actual).toBe(PlatformType.ANDROID);
    done();
  });

  it("should get PC", (done) => {
    const entry: string = "[7:14:50] device  : PC";
    const [device, actual] = parsePlatform([entry]);
    expect(device).toBe("PC");
    expect(actual).toBe(PlatformType.PC);
    done();
  });

  it("should get mac", (done) => {
    const entry: string = "[7:14:50] device  : MacBookAir10,1";
    const [device, actual] = parsePlatform([entry]);
    expect(device).toBe("MacBookAir10,1");
    expect(actual).toBe(PlatformType.MAC);
    done();
  });

  it("should get iOS", (done) => {
    const entry: string = "[7:14:50] device  : iPhone12,1";
    const [device, actual] = parsePlatform([entry]);
    expect(device).toBe("iPhone12,1");
    expect(actual).toBe(PlatformType.IOS);

    done();
  });

  it("should return undefined if defice not matched", (done) => {
    const entry: string = "[7:14:50] ANT  : ";
    const [device, actual] = parsePlatform([entry]);
    expect(device).toBe(UNKNOWN);
    expect(actual).toBe(undefined);
    done();
  });
});
