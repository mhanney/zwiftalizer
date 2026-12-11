import secondsToTime from "./secondsToTime";

describe("get secondsToTime", () => {
  it("should convert unix timestamp to HH:mm:ss part", () => {
    expect(secondsToTime(1625621382)).toBe("01:29:42");
  });
});
