import { Expressions } from "./expressions";
import getMatchAllGroups from "./getMatchAllGroups";

describe("get match all groups", () => {
  it("should extract all match groups", (done) => {
    const entries: string[] = [
      "[1624504711000]         Power: Direto (0x11CA973C) [BLE (ZC)]",
    ];
    const expected: string[] = ["1624504711000", "Power", "Direto"];
    const actual: string[][] = getMatchAllGroups(
      entries,
      Expressions.bleDeviceSelectedCompanionApp,
    );
    expect(JSON.stringify(actual[0])).toBe(JSON.stringify(expected));
    done();
  });
});
