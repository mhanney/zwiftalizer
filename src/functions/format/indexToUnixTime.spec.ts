import indexToUnixTime from "./indexToUnixTime";

describe("get indexToUnixTime", () => {
  it("should extract timestamp", (done) => {
    const entry: string = "0-1624504711000";
    const expected: number = 1624504711000;
    const actual: number | undefined = indexToUnixTime(entry);
    expect(actual).toBe(expected);
    done();
  });

  it("should return undefined when tokens is less than 2", (done) => {
    const entry: string = "1624504711000";
    const actual: number | undefined = indexToUnixTime(entry);
    expect(actual).toBeUndefined;
    done();
  });
});
