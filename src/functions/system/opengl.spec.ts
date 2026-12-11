import getMatch from "../extractor/getMatch";
import { Expressions } from "../extractor/expressions";
import cleanString from "../format/cleanString";

describe("opengl version", () => {
  it("should extract opengl major verison", (done) => {
    const entry: string = "[7:14:50] OpenGL 3.1.0 NVIDIA 359.06 initialized";
    const expected: string = "3.1.0";
    const actual: string = cleanString(
      getMatch(entry, Expressions.openGlMajor) as string,
    );
    expect(actual).toBe(expected);
    done();
  });

  it("should extract opengl minor verison", (done) => {
    const entry: string = "[7:14:50] OpenGL 3.1.0 NVIDIA 359.06 initialized";
    const expected: string = "NVIDIA";
    const actual: string = cleanString(
      getMatch(entry, Expressions.openGlMinor) as string,
    );
    expect(actual).toBe(expected);
    done();
  });
});
