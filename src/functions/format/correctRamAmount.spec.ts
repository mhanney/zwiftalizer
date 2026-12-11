// ramFunctions.test.ts
import { correctRamAmount } from "./correctRamAmount";

describe("correctRamAmount", () => {
  it("should convert GB value to GB if it is over 1024, rounding to the nearest thousand", () => {
    const result = correctRamAmount("8136GB");
    expect(result).toEqual("8GB");
  });

  it("should convert MB value to GB if it is over 1024, rounding to the nearest thousand", () => {
    const result = correctRamAmount("8136MB");
    expect(result).toEqual("8GB");
  });

  it("should not convert GB value to GB if it is 512 or less", () => {
    const result = correctRamAmount("512GB");
    expect(result).toEqual("512GB");
  });

  it("should not convert MB value to GB if it is 1024 or less", () => {
    const result = correctRamAmount("1024MB");
    expect(result).toEqual("1024MB");
  });

  it("should not convert the value if it is not GB or MB", () => {
    const result = correctRamAmount("16GB");
    expect(result).toEqual("16GB");
  });

  it("should handle values without a unit", () => {
    const result = correctRamAmount("2048");
    expect(result).toEqual("2048");
  });
});
