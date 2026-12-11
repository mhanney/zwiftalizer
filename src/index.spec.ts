import { parseSession, epochify, normalize } from "./index";

describe("module index exports", () => {
  it("should export functions", (done) => {
    expect(parseSession).not.toBeNull();
    expect(epochify).not.toBeNull();
    expect(normalize).not.toBeNull();
    done();
  });
});
