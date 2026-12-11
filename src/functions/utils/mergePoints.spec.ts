import { mergePoints } from "./mergePoints";

describe("mergePoints", () => {
  describe("basic functionality", () => {
    it("should merge two arrays with non-overlapping keys", (done) => {
      const arrayA: [number, number][] = [
        [1, 10],
        [2, 20],
      ];
      const arrayB: [number, number][] = [
        [3, 30],
        [4, 40],
      ];
      const result = mergePoints(arrayA, arrayB);

      expect(result).toHaveLength(4);
      expect(result).toContainEqual([1, 10]);
      expect(result).toContainEqual([2, 20]);
      expect(result).toContainEqual([3, 30]);
      expect(result).toContainEqual([4, 40]);
      done();
    });

    it("should merge two arrays with overlapping keys by summing values", (done) => {
      const arrayA: [number, number][] = [
        [1, 10],
        [2, 20],
      ];
      const arrayB: [number, number][] = [
        [1, 5],
        [2, 15],
      ];
      const result = mergePoints(arrayA, arrayB);

      expect(result).toHaveLength(2);
      expect(result).toContainEqual([1, 15]); // 10 + 5
      expect(result).toContainEqual([2, 35]); // 20 + 15
      done();
    });

    it("should merge arrays with partial overlap", (done) => {
      const arrayA: [number, number][] = [
        [1, 10],
        [2, 20],
        [3, 30],
      ];
      const arrayB: [number, number][] = [
        [2, 5],
        [4, 40],
      ];
      const result = mergePoints(arrayA, arrayB);

      expect(result).toHaveLength(4);
      expect(result).toContainEqual([1, 10]); // Only in A
      expect(result).toContainEqual([2, 25]); // 20 + 5 (merged)
      expect(result).toContainEqual([3, 30]); // Only in A
      expect(result).toContainEqual([4, 40]); // Only in B
      done();
    });

    it("should handle single element arrays", (done) => {
      const arrayA: [number, number][] = [[1, 10]];
      const arrayB: [number, number][] = [[2, 20]];
      const result = mergePoints(arrayA, arrayB);

      expect(result).toHaveLength(2);
      expect(result).toContainEqual([1, 10]);
      expect(result).toContainEqual([2, 20]);
      done();
    });

    it("should handle identical arrays by doubling all values", (done) => {
      const arrayA: [number, number][] = [
        [1, 10],
        [2, 20],
      ];
      const arrayB: [number, number][] = [
        [1, 10],
        [2, 20],
      ];
      const result = mergePoints(arrayA, arrayB);

      expect(result).toHaveLength(2);
      expect(result).toContainEqual([1, 20]); // 10 + 10
      expect(result).toContainEqual([2, 40]); // 20 + 20
      done();
    });
  });

  describe("edge cases", () => {
    it("should handle empty arrays", (done) => {
      const arrayA: [number, number][] = [];
      const arrayB: [number, number][] = [];
      const result = mergePoints(arrayA, arrayB);

      expect(result).toHaveLength(0);
      expect(result).toEqual([]);
      done();
    });

    it("should handle first array empty", (done) => {
      const arrayA: [number, number][] = [];
      const arrayB: [number, number][] = [
        [1, 10],
        [2, 20],
      ];
      const result = mergePoints(arrayA, arrayB);

      expect(result).toHaveLength(2);
      expect(result).toContainEqual([1, 10]);
      expect(result).toContainEqual([2, 20]);
      done();
    });

    it("should handle second array empty", (done) => {
      const arrayA: [number, number][] = [
        [1, 10],
        [2, 20],
      ];
      const arrayB: [number, number][] = [];
      const result = mergePoints(arrayA, arrayB);

      expect(result).toHaveLength(2);
      expect(result).toContainEqual([1, 10]);
      expect(result).toContainEqual([2, 20]);
      done();
    });

    it("should handle zero values", (done) => {
      const arrayA: [number, number][] = [
        [1, 0],
        [2, 10],
      ];
      const arrayB: [number, number][] = [
        [1, 5],
        [3, 0],
      ];
      const result = mergePoints(arrayA, arrayB);

      expect(result).toHaveLength(3);
      expect(result).toContainEqual([1, 5]); // 0 + 5
      expect(result).toContainEqual([2, 10]); // Only in A
      expect(result).toContainEqual([3, 0]); // Only in B
      done();
    });

    it("should handle negative values", (done) => {
      const arrayA: [number, number][] = [
        [1, -10],
        [2, 20],
      ];
      const arrayB: [number, number][] = [
        [1, 5],
        [2, -15],
      ];
      const result = mergePoints(arrayA, arrayB);

      expect(result).toHaveLength(2);
      expect(result).toContainEqual([1, -5]); // -10 + 5
      expect(result).toContainEqual([2, 5]); // 20 + (-15)
      done();
    });

    it("should handle decimal values", (done) => {
      const arrayA: [number, number][] = [
        [1, 10.5],
        [2, 20.7],
      ];
      const arrayB: [number, number][] = [
        [1, 5.2],
        [2, 15.3],
      ];
      const result = mergePoints(arrayA, arrayB);

      expect(result).toHaveLength(2);
      expect(result).toContainEqual([1, 15.7]); // 10.5 + 5.2
      expect(result).toContainEqual([2, 36]); // 20.7 + 15.3
      done();
    });

    it("should handle large numbers", (done) => {
      const arrayA: [number, number][] = [[1624504711000, 1000000]];
      const arrayB: [number, number][] = [[1624504711000, 2000000]];
      const result = mergePoints(arrayA, arrayB);

      expect(result).toHaveLength(1);
      expect(result).toContainEqual([1624504711000, 3000000]);
      done();
    });

    it("should handle duplicate keys within same array", (done) => {
      const arrayA: [number, number][] = [
        [1, 10],
        [1, 20],
      ]; // Duplicate key in A
      const arrayB: [number, number][] = [[1, 5]];
      const result = mergePoints(arrayA, arrayB);

      expect(result).toHaveLength(1);
      expect(result).toContainEqual([1, 35]); // 10 + 20 + 5
      done();
    });
  });

  describe("data type handling", () => {
    it("should maintain key as number type", (done) => {
      const arrayA: [number, number][] = [[1, 10]];
      const arrayB: [number, number][] = [[2, 20]];
      const result = mergePoints(arrayA, arrayB);

      result.forEach(([key, value]) => {
        expect(typeof key).toBe("number");
        expect(typeof value).toBe("number");
      });
      done();
    });

    it("should handle string-like numeric keys correctly", (done) => {
      const arrayA: [number, number][] = [[1, 10]];
      const arrayB: [number, number][] = [[1, 20]];
      const result = mergePoints(arrayA, arrayB);

      expect(result).toHaveLength(1);
      expect(result[0][0]).toBe(1); // Key should be number 1
      expect(result[0][1]).toBe(30); // Value should be 10 + 20
      done();
    });

    it("should return array of tuples", (done) => {
      const arrayA: [number, number][] = [[1, 10]];
      const arrayB: [number, number][] = [[2, 20]];
      const result = mergePoints(arrayA, arrayB);

      expect(Array.isArray(result)).toBe(true);
      result.forEach((item) => {
        expect(Array.isArray(item)).toBe(true);
        expect(item).toHaveLength(2);
      });
      done();
    });
  });

  describe("ordering and consistency", () => {
    it("should maintain consistent output for same input", (done) => {
      const arrayA: [number, number][] = [
        [3, 30],
        [1, 10],
        [2, 20],
      ];
      const arrayB: [number, number][] = [
        [2, 5],
        [4, 40],
        [1, 15],
      ];

      const result1 = mergePoints(arrayA, arrayB);
      const result2 = mergePoints(arrayA, arrayB);

      expect(result1).toEqual(result2);
      done();
    });

    it("should be commutative (A+B = B+A)", (done) => {
      const arrayA: [number, number][] = [
        [1, 10],
        [2, 20],
      ];
      const arrayB: [number, number][] = [
        [1, 5],
        [3, 30],
      ];

      const resultAB = mergePoints(arrayA, arrayB);
      const resultBA = mergePoints(arrayB, arrayA);

      // Sort both results by key for comparison
      const sortByKey = (arr: [number, number][]) =>
        arr.sort((a, b) => a[0] - b[0]);

      expect(sortByKey(resultAB)).toEqual(sortByKey(resultBA));
      done();
    });

    it("should handle unsorted input arrays", (done) => {
      const arrayA: [number, number][] = [
        [3, 30],
        [1, 10],
        [2, 20],
      ];
      const arrayB: [number, number][] = [
        [4, 40],
        [1, 5],
        [2, 15],
      ];
      const result = mergePoints(arrayA, arrayB);

      expect(result).toHaveLength(4);
      expect(result).toContainEqual([1, 15]); // 10 + 5
      expect(result).toContainEqual([2, 35]); // 20 + 15
      expect(result).toContainEqual([3, 30]); // Only in A
      expect(result).toContainEqual([4, 40]); // Only in B
      done();
    });
  });

  describe("real-world scenarios", () => {
    it("should merge time-series data points", (done) => {
      // Simulating FPS data at different timestamps
      const fpsData1: [number, number][] = [
        [1624504711000, 60],
        [1624504712000, 45],
        [1624504713000, 50],
      ];
      const fpsData2: [number, number][] = [
        [1624504712000, 15], // Same timestamp, should sum
        [1624504714000, 55], // New timestamp
        [1624504715000, 40], // New timestamp
      ];

      const result = mergePoints(fpsData1, fpsData2);

      expect(result).toHaveLength(5);
      expect(result).toContainEqual([1624504711000, 60]); // Only in first
      expect(result).toContainEqual([1624504712000, 60]); // 45 + 15 (merged)
      expect(result).toContainEqual([1624504713000, 50]); // Only in first
      expect(result).toContainEqual([1624504714000, 55]); // Only in second
      expect(result).toContainEqual([1624504715000, 40]); // Only in second
      done();
    });

    it("should merge network metrics data", (done) => {
      // Simulating network latency measurements
      const latencyA: [number, number][] = [
        [100, 50],
        [200, 75],
        [300, 60],
      ];
      const latencyB: [number, number][] = [
        [150, 45],
        [200, 25],
        [350, 80],
      ];

      const result = mergePoints(latencyA, latencyB);

      expect(result).toHaveLength(5);
      expect(result).toContainEqual([100, 50]); // Only in A
      expect(result).toContainEqual([150, 45]); // Only in B
      expect(result).toContainEqual([200, 100]); // 75 + 25 (merged)
      expect(result).toContainEqual([300, 60]); // Only in A
      expect(result).toContainEqual([350, 80]); // Only in B
      done();
    });

    it("should handle large datasets efficiently", (done) => {
      // Create larger arrays to test performance
      const arrayA: [number, number][] = [];
      const arrayB: [number, number][] = [];

      for (let i = 0; i < 1000; i++) {
        arrayA.push([i, i * 2]);
        arrayB.push([i + 500, i * 3]); // Some overlap
      }

      const result = mergePoints(arrayA, arrayB);

      expect(result.length).toBeGreaterThan(1000);
      expect(result.length).toBeLessThanOrEqual(1500); // Max possible with overlap

      // Check that overlapping values are correctly summed
      // arrayA[500] = [500, 1000], arrayB[0] = [500, 0] -> sum = 1000
      // arrayA[750] = [750, 1500], arrayB[250] = [750, 750] -> sum = 2250
      expect(result).toContainEqual([500, 1000]); // 1000 + 0
      expect(result).toContainEqual([750, 2250]); // 1500 + 750
      done();
    });
  });
});
