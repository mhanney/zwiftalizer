import {
  ProgressEvent,
  ProgressStage,
  ProgressConfig,
  ProgressCallbacks,
  AsyncProgressCallback,
  DEFAULT_PROGRESS_CONFIG,
} from "../../types/progress";

/**
 * ProgressManager handles progress event emission and throttling
 *
 * This class is responsible for:
 * - Managing progress callbacks
 * - Throttling event emission to prevent overwhelming
 * - Calculating completion percentages
 * - Tracking operational metadata
 * - Error handling for callback execution
 */
export class ProgressManager {
  private config: ProgressConfig;
  private callbacks: ProgressCallbacks;
  private lastEmitTime: number = 0;
  private startTime: number = 0;
  private itemsProcessed: number = 0;
  private totalItems: number = 0;

  constructor(config?: Partial<ProgressConfig>, callbacks?: ProgressCallbacks) {
    this.config = { ...DEFAULT_PROGRESS_CONFIG, ...config };
    this.callbacks = callbacks || {};
    this.startTime = Date.now();
  }

  /**
   * Initialize progress tracking with total items count
   */
  public initialize(totalItems: number): void {
    this.totalItems = totalItems;
    this.itemsProcessed = 0;
    this.startTime = Date.now();
  }

  /**
   * Report progress for the current operation
   */
  public async reportProgress(
    stage: ProgressStage,
    message: string,
    itemsProcessed?: number,
    operation?: string,
  ): Promise<void> {
    if (!this.config.enabled) {
      return;
    }

    const now: number = Date.now();

    // Update items processed if provided
    if (itemsProcessed !== undefined) {
      this.itemsProcessed = itemsProcessed;
    }

    // Throttle events to prevent overwhelming
    if (now - this.lastEmitTime < this.config.throttleMs) {
      return;
    }

    const percentage: number = this.calculatePercentage();
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const metadata: Record<string, any> = this.buildMetadata(operation);

    const event: ProgressEvent = {
      stage,
      percentage,
      message,
      timestamp: now,
      metadata,
    };

    await this.emitEvent(event, this.callbacks.onProgress);
    this.lastEmitTime = now;
  }

  /**
   * Report parsing start
   */
  public async reportStart(
    message: string = "Starting log parsing",
  ): Promise<void> {
    if (!this.config.enabled) {
      return;
    }

    const event: ProgressEvent = {
      stage: ProgressStage.INITIALIZATION,
      percentage: 0,
      message,
      timestamp: Date.now(),
      metadata: this.buildMetadata("start"),
    };

    await this.emitEvent(event, this.callbacks.onStart);
    await this.emitEvent(event, this.callbacks.onProgress);
  }

  /**
   * Report parsing completion
   */
  public async reportComplete(
    message: string = "Log parsing completed",
  ): Promise<void> {
    if (!this.config.enabled) {
      return;
    }

    const event: ProgressEvent = {
      stage: ProgressStage.COMPLETE,
      percentage: 100,
      message,
      timestamp: Date.now(),
      metadata: this.buildMetadata("complete"),
    };

    await this.emitEvent(event, this.callbacks.onComplete);
    await this.emitEvent(event, this.callbacks.onProgress);
  }

  /**
   * Report an error (parsing can continue)
   */
  public async reportError(message: string, error?: Error): Promise<void> {
    if (!this.config.enabled) {
      return;
    }

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const metadata: Record<string, any> = this.buildMetadata("error");
    if (error) {
      metadata.error = {
        name: error.name,
        message: error.message,
        stack: error.stack,
      };
    }

    const event: ProgressEvent = {
      stage: ProgressStage.PARSING, // Keep current stage
      percentage: this.calculatePercentage(),
      message,
      timestamp: Date.now(),
      metadata,
    };

    await this.emitEvent(event, this.callbacks.onError);
    await this.emitEvent(event, this.callbacks.onProgress);
  }

  /**
   * Report a warning (parsing continues)
   */
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  public async reportWarning(message: string, details?: any): Promise<void> {
    if (!this.config.enabled) {
      return;
    }

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const metadata: Record<string, any> = this.buildMetadata("warning");
    if (details) {
      metadata.warning = details;
    }

    const event: ProgressEvent = {
      stage: ProgressStage.PARSING, // Keep current stage
      percentage: this.calculatePercentage(),
      message,
      timestamp: Date.now(),
      metadata,
    };

    await this.emitEvent(event, this.callbacks.onWarning);
    await this.emitEvent(event, this.callbacks.onProgress);
  }

  /**
   * Increment items processed count
   */
  public incrementProgress(count: number = 1): void {
    this.itemsProcessed += count;
  }

  /**
   * Get current completion percentage
   */
  public getPercentage(): number {
    return this.calculatePercentage();
  }

  /**
   * Calculate completion percentage
   */
  private calculatePercentage(): number {
    if (this.totalItems === 0) {
      return 0;
    }
    return Math.min(
      100,
      Math.round((this.itemsProcessed / this.totalItems) * 100),
    );
  }

  /**
   * Build metadata object for progress events
   */
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  private buildMetadata(operation?: string): Record<string, any> {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const metadata: Record<string, any> = {
      ...(this.config.customMetadata || {}),
    };

    if (operation) {
      metadata.operation = operation;
    }

    if (this.totalItems > 0) {
      metadata.itemsProcessed = this.itemsProcessed;
      metadata.totalItems = this.totalItems;
    }

    if (this.config.includeProcessingRate && this.itemsProcessed > 0) {
      const elapsedSeconds: number = (Date.now() - this.startTime) / 1000;
      metadata.processingRate = Math.round(
        this.itemsProcessed / elapsedSeconds,
      );
    }

    return metadata;
  }

  /**
   * Safely emit an event to a callback
   */
  private async emitEvent(
    event: ProgressEvent,
    callback?: AsyncProgressCallback,
  ): Promise<void> {
    if (!callback) {
      return;
    }

    try {
      // Set a timeout for callback execution to prevent hanging
      await Promise.race([
        callback(event),
        new Promise((_, reject) =>
          setTimeout(
            () => reject(new Error("Progress callback timeout")),
            5000,
          ),
        ),
      ]);
    } catch (error) {
      // Log error but don't interrupt parsing
      // eslint-disable-next-line no-console
      console.warn("Progress callback failed:", error);
    }
  }
}
