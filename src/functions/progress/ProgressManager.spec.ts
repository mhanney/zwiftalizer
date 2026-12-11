import { ProgressManager } from "./ProgressManager";
import {
  ProgressStage,
  ProgressEvent,
  ProgressConfig,
  ProgressCallbacks,
} from "../../types/progress";

describe("ProgressManager", () => {
  let progressEvents: ProgressEvent[] = [];
  let mockCallback: jest.MockedFunction<
    (event: ProgressEvent) => Promise<void>
  >;

  beforeEach(() => {
    progressEvents = [];
    mockCallback = jest
      .fn()
      .mockImplementation(async (event: ProgressEvent) => {
        progressEvents.push(event);
      });
  });

  describe("basic functionality", () => {
    it("should create ProgressManager with default config", () => {
      const manager = new ProgressManager();
      expect(manager).toBeInstanceOf(ProgressManager);
    });

    it("should emit progress events when configured", async () => {
      const callbacks: ProgressCallbacks = {
        onProgress: mockCallback,
      };

      const manager = new ProgressManager(undefined, callbacks);

      await manager.reportProgress(
        ProgressStage.PARSING,
        "Test message",
        5,
        "test-operation",
      );

      expect(mockCallback).toHaveBeenCalledTimes(1);
      expect(progressEvents).toHaveLength(1);
      expect(progressEvents[0].stage).toBe(ProgressStage.PARSING);
      expect(progressEvents[0].message).toBe("Test message");
    });

    it("should not emit events when disabled", async () => {
      const config: Partial<ProgressConfig> = { enabled: false };
      const callbacks: ProgressCallbacks = {
        onProgress: mockCallback,
      };

      const manager = new ProgressManager(config, callbacks);

      await manager.reportProgress(ProgressStage.PARSING, "Test message");

      expect(mockCallback).not.toHaveBeenCalled();
    });
  });

  describe("throttling", () => {
    it("should throttle events based on configuration", async () => {
      const config: Partial<ProgressConfig> = {
        enabled: true,
        throttleMs: 100,
      };
      const callbacks: ProgressCallbacks = {
        onProgress: mockCallback,
      };

      const manager = new ProgressManager(config, callbacks);

      // Emit multiple events quickly
      await manager.reportProgress(ProgressStage.PARSING, "Message 1");
      await manager.reportProgress(ProgressStage.PARSING, "Message 2");
      await manager.reportProgress(ProgressStage.PARSING, "Message 3");

      // Should only emit the first event due to throttling
      expect(mockCallback).toHaveBeenCalledTimes(1);
      expect(progressEvents[0].message).toBe("Message 1");
    });

    it("should emit after throttle period expires", async () => {
      const config: Partial<ProgressConfig> = {
        enabled: true,
        throttleMs: 50,
      };
      const callbacks: ProgressCallbacks = {
        onProgress: mockCallback,
      };

      const manager = new ProgressManager(config, callbacks);

      await manager.reportProgress(ProgressStage.PARSING, "Message 1");

      // Wait for throttle period to expire
      await new Promise((resolve) => setTimeout(resolve, 60));

      await manager.reportProgress(ProgressStage.PARSING, "Message 2");

      expect(mockCallback).toHaveBeenCalledTimes(2);
      expect(progressEvents[1].message).toBe("Message 2");
    });
  });

  describe("percentage calculation", () => {
    it("should calculate percentage correctly", () => {
      const manager = new ProgressManager();

      manager.initialize(100);
      expect(manager.getPercentage()).toBe(0);

      manager.incrementProgress(25);
      expect(manager.getPercentage()).toBe(25);

      manager.incrementProgress(25);
      expect(manager.getPercentage()).toBe(50);

      manager.incrementProgress(50);
      expect(manager.getPercentage()).toBe(100);
    });

    it("should not exceed 100%", () => {
      const manager = new ProgressManager();

      manager.initialize(10);
      manager.incrementProgress(15); // More than total

      expect(manager.getPercentage()).toBe(100);
    });
  });

  describe("metadata", () => {
    it("should include processing rate when enabled", async () => {
      const config: Partial<ProgressConfig> = {
        enabled: true,
        includeProcessingRate: true,
      };
      const callbacks: ProgressCallbacks = {
        onProgress: mockCallback,
      };

      const manager = new ProgressManager(config, callbacks);
      manager.initialize(100);
      manager.incrementProgress(10);

      // Add small delay to ensure processing rate can be calculated
      await new Promise((resolve) => setTimeout(resolve, 10));

      await manager.reportProgress(ProgressStage.PARSING, "Test message");

      expect(progressEvents[0].metadata?.processingRate).toBeGreaterThan(0);
    });

    it("should include custom metadata", async () => {
      const config: Partial<ProgressConfig> = {
        enabled: true,
        customMetadata: { userId: "test-user", sessionId: "test-session" },
      };
      const callbacks: ProgressCallbacks = {
        onProgress: mockCallback,
      };

      const manager = new ProgressManager(config, callbacks);

      await manager.reportProgress(ProgressStage.PARSING, "Test message");

      expect(progressEvents[0].metadata?.userId).toBe("test-user");
      expect(progressEvents[0].metadata?.sessionId).toBe("test-session");
    });
  });

  describe("error handling", () => {
    it("should handle callback errors gracefully", async () => {
      const errorCallback = jest
        .fn()
        .mockRejectedValue(new Error("Callback failed"));
      const callbacks: ProgressCallbacks = {
        onProgress: errorCallback,
      };

      const manager = new ProgressManager(undefined, callbacks);

      // Mock console.warn to suppress error output during tests
      const consoleSpy = jest
        .spyOn(console, "warn")
        .mockImplementation(() => {});

      try {
        // Should not throw even if callback fails
        await expect(
          manager.reportProgress(ProgressStage.PARSING, "Test"),
        ).resolves.not.toThrow();

        expect(errorCallback).toHaveBeenCalled();
        expect(consoleSpy).toHaveBeenCalledWith(
          "Progress callback failed:",
          expect.any(Error),
        );
      } finally {
        consoleSpy.mockRestore();
      }
    });

    it("should report errors with error details", async () => {
      const callbacks: ProgressCallbacks = {
        onProgress: mockCallback,
        onError: mockCallback,
      };

      const manager = new ProgressManager(undefined, callbacks);
      const testError = new Error("Test error");

      await manager.reportError("Something went wrong", testError);

      expect(mockCallback).toHaveBeenCalledTimes(2); // onError + onProgress
      const errorEvent = progressEvents.find((e) => e.metadata?.error);
      expect((errorEvent?.metadata?.error as Error)?.message).toBe(
        "Test error",
      );
    });

    it("should report warnings", async () => {
      const callbacks: ProgressCallbacks = {
        onProgress: mockCallback,
        onWarning: mockCallback,
      };

      const manager = new ProgressManager(undefined, callbacks);

      await manager.reportWarning("This is a warning", { code: "WARN_001" });

      expect(mockCallback).toHaveBeenCalledTimes(2); // onWarning + onProgress
      const warningEvent = progressEvents.find((e) => e.metadata?.warning);
      expect((warningEvent?.metadata?.warning as { code: string })?.code).toBe(
        "WARN_001",
      );
    });
  });

  describe("lifecycle events", () => {
    it("should report start and complete events", async () => {
      const callbacks: ProgressCallbacks = {
        onStart: mockCallback,
        onComplete: mockCallback,
        onProgress: mockCallback,
      };

      const manager = new ProgressManager(undefined, callbacks);

      await manager.reportStart("Starting parsing");
      await manager.reportComplete("Parsing complete");

      expect(mockCallback).toHaveBeenCalledTimes(4); // start + progress, complete + progress
      expect(progressEvents[0].stage).toBe(ProgressStage.INITIALIZATION);
      expect(progressEvents[0].percentage).toBe(0);
      expect(progressEvents[2].stage).toBe(ProgressStage.COMPLETE);
      expect(progressEvents[2].percentage).toBe(100);
    });
  });

  describe("callback timeout", () => {
    it("should timeout slow callbacks", async () => {
      const slowCallback = jest.fn().mockImplementation(async () => {
        await new Promise((resolve) => setTimeout(resolve, 6000)); // Longer than 5s timeout
      });

      const callbacks: ProgressCallbacks = {
        onProgress: slowCallback,
      };

      const manager = new ProgressManager(undefined, callbacks);

      // Mock console.warn to suppress timeout warning
      const consoleSpy = jest
        .spyOn(console, "warn")
        .mockImplementation(() => {});

      try {
        // Should complete despite slow callback
        const startTime = Date.now();
        await manager.reportProgress(ProgressStage.PARSING, "Test");
        const endTime = Date.now();

        expect(endTime - startTime).toBeLessThan(6000); // Should timeout before 6s
        expect(slowCallback).toHaveBeenCalled();
        expect(consoleSpy).toHaveBeenCalledWith(
          "Progress callback failed:",
          expect.any(Error),
        );
      } finally {
        consoleSpy.mockRestore();
      }
    }, 7000); // Increase Jest timeout for this test
  });
});
