/**
 * Progress reporting types for Zwift log parsing
 *
 * These types provide a clean interface for progress callbacks without
 * any dependencies on AWS SDK or WebSocket implementations.
 */

/**
 * Parsing stage enumeration
 */
export enum ProgressStage {
  INITIALIZATION = "initialization",
  PREPROCESSING = "preprocessing",
  PARSING = "parsing",
  ANALYSIS = "analysis",
  VALIDATION = "validation",
  COMPLETE = "complete",
}

/**
 * Progress event emitted during parsing operations
 */
export interface ProgressEvent {
  /** Current parsing stage */
  stage: ProgressStage;

  /** Completion percentage (0-100) */
  percentage: number;

  /** Human-readable description of current operation */
  message: string;

  /** Timestamp when event was generated */
  timestamp: number;

  /** Optional metadata about the current operation */
  metadata?: {
    /** Items processed so far */
    itemsProcessed?: number;

    /** Total items to process */
    totalItems?: number;

    /** Current operation details */
    operation?: string;

    /** Processing rate (items per second) */
    processingRate?: number;

    /** Additional context data */
    [key: string]: unknown;
  };
}

/**
 * Async progress callback function type
 *
 * The parser will call this function with progress events.
 * Implementation (like WebSocket publishing) is handled by the caller.
 */
export type AsyncProgressCallback = (event: ProgressEvent) => Promise<void>;

/**
 * Progress configuration options
 */
export interface ProgressConfig {
  /** Enable progress reporting */
  enabled: boolean;

  /** Minimum time between progress events in milliseconds */
  throttleMs: number;

  /** Include processing rate in metadata */
  includeProcessingRate: boolean;

  /** Custom metadata to include in all events */
  customMetadata?: Record<string, unknown>;
}

/**
 * Progress callbacks configuration
 */
export interface ProgressCallbacks {
  /** Called for general progress updates */
  onProgress?: AsyncProgressCallback;

  /** Called when parsing starts */
  onStart?: AsyncProgressCallback;

  /** Called when parsing completes successfully */
  onComplete?: AsyncProgressCallback;

  /** Called when an error occurs (parsing continues) */
  onError?: AsyncProgressCallback;

  /** Called for warnings (parsing continues) */
  onWarning?: AsyncProgressCallback;
}

/**
 * Options for parseLog function with progress support
 */
export interface ParseLogOptions {
  /** Progress reporting configuration */
  progress?: {
    /** Progress configuration */
    config?: Partial<ProgressConfig>;

    /** Progress callbacks */
    callbacks?: ProgressCallbacks;
  };
}

/**
 * Default progress configuration
 */
export const DEFAULT_PROGRESS_CONFIG: ProgressConfig = {
  enabled: true,
  throttleMs: 250, // 4 updates per second - good for WebSocket
  includeProcessingRate: true,
  customMetadata: undefined,
};
