import zeroPad from "./zeroPad";

describe("zeroPad", () => {
  it("Should pad single digit", (done) => {
    const result: string = zeroPad("8:32:45");
    expect(result).toBe("08:32:45");
    done();
  });

  it("Should not pad double digit", (done) => {
    const result: string = zeroPad("10:02:01");
    expect(result).toBe("10:02:01");
    done();
  });
});
