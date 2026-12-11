import { UNKNOWN } from "../../constants";
import getMatch from "../extractor/getMatch";
import { Expressions } from "../extractor/expressions";
import cleanString from "../format/cleanString";

describe("opengl version", () => {
  it("should extract opengl apple metal", (done) => {
    const entry: string =
      "[9:30:26] OpenGL OpenGL ES 3.0 Metal - 66.6 initialized";
    const expected: string = "OpenGL ES 3.0 Metal - 66.6";
    const actual: string = cleanString(
      getMatch(entry, Expressions.openGl) as string,
    );
    expect(actual).toBe(expected);
    done();
  });

  it("should extract opengl android ES", (done) => {
    const entry: string =
      "[10:25:44] OpenGL OpenGL ES 3.2 V@444.0 (GIT@39a1dfd, Ic628754133, 1593471350) (Date:06/29/20) initialized";
    const expected: string =
      "OpenGL ES 3.2 V@444.0 (GIT@39a1dfd, Ic628754133, 1593471350) (Date:06/29/20)";
    const actual: string = cleanString(
      getMatch(entry, Expressions.openGl) as string,
    );
    expect(actual).toBe(expected);
    done();
  });

  it("should return unknown when no match captures found", (done) => {
    const entry: string = "[15:15:26] ";
    const expected: string = UNKNOWN;
    const actual: string = cleanString(
      getMatch(entry, Expressions.openGl) as string,
    );
    expect(actual).toBe(expected);
    done();
  });

  it("should return unknown when no match found at all", (done) => {
    const entry: string = "[15:15:26] foo";
    const expected: string = UNKNOWN;
    const actual: string = cleanString(
      getMatch(entry, Expressions.openGl) as string,
    );
    expect(actual).toBe(expected);
    done();
  });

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
