import { UNKNOWN } from "../../constants";
import { Expressions } from "../extractor/expressions";
import getMatch from "../extractor/getMatch";

describe("ram", () => {
  it("should get ram when defined", (done) => {
    const entry: string = "[22:26:55] RAM: 4GB";
    const result: string | undefined = getMatch(
      entry,
      Expressions.ram,
    ) as string;
    expect(result).toBe("4GB");
    done();
  });

  it("should get undefined when RAM not present", (done) => {
    const entry: string = "[22:26:55] RAM: ";
    const result: string | undefined = getMatch(
      entry,
      Expressions.ram,
    ) as string;
    expect(result).toBe(UNKNOWN);
    done();
  });
});
0;
