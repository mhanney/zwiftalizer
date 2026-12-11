import { Expressions } from "../extractor/expressions";
import getMatch from "../extractor/getMatch";

describe("get pairing screen", () => {
  it("should extract pairing screen", (done) => {
    const entry: string[] = ["[123456789] PairingScreen CTOR"];
    const expected: number = 123456789;
    const actual: number = getMatch(entry, Expressions.pairingScreen) as number;
    expect(actual).toBe(expected);
    done();
  });
});
