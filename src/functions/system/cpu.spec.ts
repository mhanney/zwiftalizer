import { Expressions } from "../extractor/expressions";
import getMatch from "../extractor/getMatch";
import cleanCpuVendor from "../format/cleanCpuVendor";
import cleanString from "../format/cleanString";
import titleCase from "../format/titleCase";

describe("cpu", () => {
  it("should get AMD Ryzen", (done) => {
    const entry: string = "[16:49:29] CPU: AMD Ryzen 9 3900X 12-Core Processor";
    const vendor: string | undefined = titleCase(
      cleanCpuVendor(
        cleanString(getMatch(entry, Expressions.cpuVendor) as string),
      ),
    );
    expect(vendor).toBe("AMD");
    const model: string | undefined = cleanString(
      getMatch(entry, Expressions.cpuName) as string,
    );
    expect(model).toBe("Ryzen 9 3900X 12-Core Processor");
    done();
  });

  it("should get Xeon", (done) => {
    const entry: string =
      "[14:31:38] CPU: Intel(R) Xeon(R) CPU E3-1225 v3 @ 3.20GHz";
    const vendor: string | undefined = titleCase(
      cleanCpuVendor(
        cleanString(getMatch(entry, Expressions.cpuVendor) as string),
      ),
    );
    expect(vendor).toBe("Intel");
    const model: string | undefined = cleanString(
      getMatch(entry, Expressions.cpuName) as string,
    );
    expect(model).toBe("Xeon CPU E3-1225 v3 @ 3.20GHz");
    done();
  });

  it("should get Core i7", (done) => {
    const entry: string =
      "[20:27:04] CPU: Intel(R) Core(TM) i7-7700K CPU @ 4.20GHz";
    const vendor: string | undefined = titleCase(
      cleanCpuVendor(
        cleanString(getMatch(entry, Expressions.cpuVendor) as string),
      ),
    );
    expect(vendor).toBe("Intel");
    const model: string | undefined = cleanString(
      getMatch(entry, Expressions.cpuName) as string,
    );
    expect(model).toBe("Core i7-7700K CPU @ 4.20GHz");
    done();
  });

  it("should get 12 Gen Core i5", (done) => {
    const entry: string =
      "[14:19:25] CPU: 12th Gen Intel(R) Core(TM) i5-12600K";
    const vendor: string | undefined = titleCase(
      cleanCpuVendor(
        cleanString(getMatch(entry, Expressions.cpuVendor) as string),
      ),
    );
    expect(vendor).toBe("Intel");
    const model: string | undefined = cleanString(
      getMatch(entry, Expressions.cpuName) as string,
    );
    expect(model).toBe("Core i5-12600K");
    done();
  });
});
0;
