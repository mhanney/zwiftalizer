import toHoursMinutesSeconds from "./toHoursMinutesSeconds";

describe("toHoursMinutesSeconds", () => {
  it("Should return zero padded zero hours minutes seconds string", (done) => {
    const result: string | undefined = toHoursMinutesSeconds(0);
    expect(result).toBe("00:00:00");
    done();
  });

  it("Should return 1 second", (done) => {
    const result: string | undefined = toHoursMinutesSeconds(1);
    expect(result).toBe("00:00:01");
    done();
  });

  it("Should return 12 minutes", (done) => {
    const result: string | undefined = toHoursMinutesSeconds(720);
    expect(result).toBe("00:12:00");
    done();
  });

  it("Should return 1 hour 1 minute", (done) => {
    const result: string | undefined = toHoursMinutesSeconds(3601);
    expect(result).toBe("01:00:01");
    done();
  });

  it("Should return 24 hours", (done) => {
    const result: string | undefined = toHoursMinutesSeconds(86400);
    expect(result).toBe("24:00:00");
    done();
  });

  it("Should not wrap durations longer than a day", () => {
    expect(toHoursMinutesSeconds(30 * 3600 + 61)).toBe("30:01:01");
  });
});
