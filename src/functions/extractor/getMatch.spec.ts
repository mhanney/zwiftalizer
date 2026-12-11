import getMatch from "./getMatch";
import { Expressions } from "./expressions";
import { MatchReturnType } from "../../types/matchTypes";
import { UNKNOWN } from "../../constants";

describe("get match", () => {
  describe("basic functionality", () => {
    it("should extract timestamp from array", (done) => {
      const entries: string[] = [
        "[1624504711000] CPU: Intel(R) Core(TM)2 Duo CPU     E8400  @ 3.00GHz",
      ];
      const expected: number = 1624504711000;
      const actual: string | boolean | number | undefined = getMatch(
        entries,
        Expressions.timestamp,
      );
      expect(actual).toBe(expected);
      done();
    });

    it("should extract timestamp from string", (done) => {
      const entry: string =
        "[1624504711000] CPU: Intel(R) Core(TM)2 Duo CPU     E8400  @ 3.00GHz";
      const expected: number = 1624504711000;
      const actual: string | boolean | number | undefined = getMatch(
        entry,
        Expressions.timestamp,
      );
      expect(actual).toBe(expected);
      done();
    });

    it("should return undefined if timestamp not present in string", (done) => {
      const entry: string =
        "CPU: Intel(R) Core(TM)2 Duo CPU     E8400  @ 3.00GHz";
      const actual: number = getMatch(entry, Expressions.timestamp) as number;
      expect(actual).toBeUndefined();
      done();
    });

    it("should return undefined if timestamp not present in array", (done) => {
      const entries: string[] = [
        "CPU: Intel(R) Core(TM)2 Duo CPU     E8400  @ 3.00GHz",
        "Another line without timestamp",
      ];
      const actual: number = getMatch(entries, Expressions.timestamp) as number;
      expect(actual).toBeUndefined();
      done();
    });
  });

  describe("reverse search", () => {
    it("should find first match in normal order", (done) => {
      const entries: string[] = [
        "[1624504711000] First entry",
        "[1624504712000] Second entry",
        "[1624504713000] Third entry",
      ];
      const actual: number = getMatch(
        entries,
        Expressions.timestamp,
        false,
      ) as number;
      expect(actual).toBe(1624504711000);
      done();
    });

    it("should find last match in reverse order", (done) => {
      const entries: string[] = [
        "[1624504711000] First entry",
        "[1624504712000] Second entry",
        "[1624504713000] Third entry",
      ];
      const actual: number = getMatch(
        entries,
        Expressions.timestamp,
        true,
      ) as number;
      expect(actual).toBe(1624504713000);
      done();
    });

    it("should handle empty array", (done) => {
      const entries: string[] = [];
      const actual: number = getMatch(entries, Expressions.timestamp) as number;
      expect(actual).toBeUndefined();
      done();
    });
  });

  describe("expression substitution", () => {
    it("should substitute expression patterns", (done) => {
      const entries: string[] = [
        "[1624504711000] [ANT]: pairing deviceid 12345 to channel 2",
      ];
      const actual = getMatch(
        entries,
        Expressions.antDevice,
        false,
        "CHANNEL_ID",
        "2",
      );
      expect(actual).toBe(1624504711000);
      done();
    });

    it("should handle substitution with no match", (done) => {
      const entries: string[] = [
        "[1624504711000] [ANT]: pairing deviceid 12345 to channel 3",
      ];
      const actual = getMatch(
        entries,
        Expressions.antDevice,
        false,
        "CHANNEL_ID",
        "2",
      );
      expect(actual).toBeUndefined();
      done();
    });

    it("should work without substitution", (done) => {
      const entries: string[] = [
        "[1624504711000] CPU: Intel(R) Core(TM)2 Duo CPU",
      ];
      const actual = getMatch(
        entries,
        Expressions.timestamp,
        false,
        undefined,
        undefined,
      );
      expect(actual).toBe(1624504711000);
      done();
    });
  });

  describe("return types", () => {
    it("should return string when MatchReturnType is STRING", (done) => {
      const entries: string[] = [
        "[1624504711000] CPU: Intel(R) Core(TM)2 Duo CPU     E8400  @ 3.00GHz",
      ];
      const actual = getMatch(entries, Expressions.cpuName);
      expect(typeof actual).toBe("string");
      expect(actual).toBe("Core(TM)2 Duo CPU     E8400  @ 3.00GHz");
      done();
    });

    it("should return UNKNOWN when MatchReturnType is STRING but no match", (done) => {
      const entries: string[] = ["Some line without CPU info"];
      const actual = getMatch(entries, Expressions.cpuName);
      expect(actual).toBe(UNKNOWN);
      done();
    });

    it("should return number when MatchReturnType is NUMBER", (done) => {
      const entries: string[] = ["[1624504711000] Some log entry"];
      const actual = getMatch(entries, Expressions.timestamp);
      expect(typeof actual).toBe("number");
      expect(actual).toBe(1624504711000);
      done();
    });

    it("should return undefined when MatchReturnType is NUMBER but no match", (done) => {
      const entries: string[] = ["Some line without timestamp"];
      const actual = getMatch(entries, Expressions.timestamp);
      expect(actual).toBeUndefined();
      done();
    });
  });

  describe("edge cases", () => {
    it("should handle null match groups", (done) => {
      const customExtractor = {
        expression: /\[(\d+)\]\s+test/,
        matchIndex: 2, // Index that doesn't exist
        returnType: MatchReturnType.NUMBER,
      };
      const entries: string[] = ["[1624504711000] test"];
      const actual = getMatch(entries, customExtractor);
      expect(actual).toBeNaN();
      done();
    });

    it("should handle multiple entries with some matches", (done) => {
      const entries: string[] = [
        "Line without timestamp",
        "[1624504711000] First timestamp",
        "Another line without timestamp",
        "[1624504712000] Second timestamp",
      ];
      const actual = getMatch(entries, Expressions.timestamp);
      expect(actual).toBe(1624504711000); // Should return first match
      done();
    });

    it("should handle reverse search with multiple entries", (done) => {
      const entries: string[] = [
        "Line without timestamp",
        "[1624504711000] First timestamp",
        "Another line without timestamp",
        "[1624504712000] Second timestamp",
      ];
      const actual = getMatch(entries, Expressions.timestamp, true);
      expect(actual).toBe(1624504712000); // Should return last match
      done();
    });

    it("should handle invalid regex substitution gracefully", (done) => {
      const entries: string[] = ["[1624504711000] Some entry"];
      // Using a substitution that doesn't exist in the regex
      const actual = getMatch(
        entries,
        Expressions.timestamp,
        false,
        "NONEXISTENT_KEY",
        "value",
      );
      expect(actual).toBe(1624504711000); // Should still work with original regex
      done();
    });

    it("should parse integer correctly for NUMBER return type", (done) => {
      const entries: string[] = [
        "[1624504711000] pairing deviceid 12345 to channel 1",
      ];
      // Test deviceId extraction which should be parsed as integer
      const customExtractor = {
        expression: /pairing deviceid (\d+) to channel/,
        matchIndex: 1,
        returnType: MatchReturnType.NUMBER,
      };
      const actual = getMatch(entries, customExtractor);
      expect(actual).toBe(12345);
      expect(typeof actual).toBe("number");
      done();
    });
  });
});
