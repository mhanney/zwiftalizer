import { parseLog } from "./parseLog";
import { ProgressEvent, ProgressStage } from "../../types/progress";

describe("parseLog with progress support", () => {
  const sampleLogContent = `
[12:00:00] Sample log entry
[12:00:01] Another log entry
[12:00:02] Final log entry
  `;

  let progressEvents: ProgressEvent[] = [];
  let mockProgressCallback: jest.MockedFunction<
    (event: ProgressEvent) => Promise<void>
  >;

  beforeEach(() => {
    progressEvents = [];
    mockProgressCallback = jest
      .fn()
      .mockImplementation(async (event: ProgressEvent) => {
        progressEvents.push(event);
      });
  });

  describe("backward compatibility", () => {
    it("should work with old synchronous signature", () => {
      const report = parseLog(sampleLogContent, "test-id");

      expect(report).toBeDefined();
      expect(report.id).toBe("test-id");
      expect(typeof report).toBe("object");
      expect(report.version).toBeDefined();
    });

    it("should return synchronously when no progress callbacks provided", () => {
      const result = parseLog(sampleLogContent, "test-id", {}) as any; // Type assertion needed due to overload complexity

      // Should be synchronous (not a Promise)
      expect(result).toBeDefined();
      expect(typeof result).toBe("object");
      expect(result.id).toBe("test-id");
    });
  });

  describe("async progress support", () => {
    it("should return Promise when progress callbacks provided", async () => {
      const result = parseLog(sampleLogContent, "test-id", {
        progress: {
          callbacks: {
            onProgress: mockProgressCallback,
          },
        },
      });

      // Should be async (Promise)
      expect(result).toBeInstanceOf(Promise);

      const report = await result;
      expect(report).toBeDefined();
      expect(report.id).toBe("test-id");
    });

    it("should emit progress events during parsing", async () => {
      const result = await parseLog(sampleLogContent, "test-id", {
        progress: {
          callbacks: {
            onProgress: mockProgressCallback,
          },
        },
      });

      expect(result).toBeDefined();
      expect(mockProgressCallback).toHaveBeenCalled();
      expect(progressEvents.length).toBeGreaterThan(0);

      // Should have start and end events
      const stages = progressEvents.map((e) => e.stage);
      expect(stages).toContain(ProgressStage.INITIALIZATION);
      expect(stages).toContain(ProgressStage.COMPLETE);
    });

    it("should emit all lifecycle events", async () => {
      const mockStartCallback = jest.fn().mockResolvedValue(undefined);
      const mockCompleteCallback = jest.fn().mockResolvedValue(undefined);

      const result = await parseLog(sampleLogContent, "test-id", {
        progress: {
          callbacks: {
            onProgress: mockProgressCallback,
            onStart: mockStartCallback,
            onComplete: mockCompleteCallback,
          },
        },
      });

      expect(result).toBeDefined();
      expect(mockStartCallback).toHaveBeenCalledTimes(1);
      expect(mockCompleteCallback).toHaveBeenCalledTimes(1);
      expect(mockProgressCallback).toHaveBeenCalled();
    });

    it("should include metadata in progress events", async () => {
      await parseLog(sampleLogContent, "test-id", {
        progress: {
          config: {
            enabled: true,
            includeProcessingRate: true,
            customMetadata: { sessionId: "test-session" },
          },
          callbacks: {
            onProgress: mockProgressCallback,
          },
        },
      });

      const eventWithMetadata = progressEvents.find((e) => e.metadata);
      expect(eventWithMetadata?.metadata?.sessionId).toBe("test-session");
    });

    it("should handle progress callback errors gracefully", async () => {
      const errorCallback = jest
        .fn()
        .mockRejectedValue(new Error("Callback failed"));

      // Mock console.warn to suppress error output during tests
      const consoleSpy = jest
        .spyOn(console, "warn")
        .mockImplementation(() => {});

      try {
        // Should not throw even if progress callback fails
        await expect(
          parseLog(sampleLogContent, "test-id", {
            progress: {
              callbacks: {
                onProgress: errorCallback,
              },
            },
          }),
        ).resolves.toBeDefined();

        expect(errorCallback).toHaveBeenCalled();
        expect(consoleSpy).toHaveBeenCalledWith(
          "Progress callback failed:",
          expect.any(Error),
        );
      } finally {
        consoleSpy.mockRestore();
      }
    });

    it("should respect throttling configuration", async () => {
      await parseLog(sampleLogContent, "test-id", {
        progress: {
          config: {
            enabled: true,
            throttleMs: 1000, // Very high throttling
          },
          callbacks: {
            onProgress: mockProgressCallback,
          },
        },
      });

      // With high throttling, should have fewer progress events
      const progressOnlyEvents = progressEvents.filter(
        (e) =>
          e.stage !== ProgressStage.INITIALIZATION &&
          e.stage !== ProgressStage.COMPLETE,
      );

      // Should still have some events, but throttled
      expect(progressOnlyEvents.length).toBeGreaterThan(0);
      expect(progressOnlyEvents.length).toBeLessThan(10); // Should be throttled
    });
  });

  describe("progress stages", () => {
    it("should go through expected parsing stages", async () => {
      await parseLog(sampleLogContent, "test-id", {
        progress: {
          config: {
            enabled: true,
            throttleMs: 0, // No throttling for this test
          },
          callbacks: {
            onProgress: mockProgressCallback,
          },
        },
      });

      const stages = progressEvents.map((e) => e.stage);
      const uniqueStages = [...new Set(stages)];

      expect(uniqueStages).toContain(ProgressStage.INITIALIZATION);
      expect(uniqueStages).toContain(ProgressStage.PREPROCESSING);
      expect(uniqueStages).toContain(ProgressStage.COMPLETE);

      // Note: PARSING, ANALYSIS, VALIDATION stages might be skipped or throttled
      // for very simple log files, but should include at least these core stages
    });

    it("should show increasing percentages", async () => {
      await parseLog(sampleLogContent, "test-id", {
        progress: {
          callbacks: {
            onProgress: mockProgressCallback,
          },
        },
      });

      const percentages = progressEvents.map((e) => e.percentage);

      // First event should be 0%
      expect(percentages[0]).toBe(0);

      // Last event should be 100%
      expect(percentages[percentages.length - 1]).toBe(100);

      // Should be generally increasing (allowing for some variation due to throttling)
      const firstHalf = percentages.slice(
        0,
        Math.floor(percentages.length / 2),
      );
      const secondHalf = percentages.slice(Math.floor(percentages.length / 2));

      const avgFirstHalf =
        firstHalf.reduce((a, b) => a + b, 0) / firstHalf.length;
      const avgSecondHalf =
        secondHalf.reduce((a, b) => a + b, 0) / secondHalf.length;

      expect(avgSecondHalf).toBeGreaterThanOrEqual(avgFirstHalf);
    });
  });
});
