/**
 * Example usage of the progress functionality
 * This demonstrates how to use the parser with WebSocket-style progress callbacks
 */

import { parseLog, ProgressEvent, Report } from "../index";

// Mock WebSocket publisher for testing
const mockWebSocketPublisher: (event: ProgressEvent) => Promise<void> = async (
  event: ProgressEvent,
): Promise<void> => {
  // eslint-disable-next-line no-console
  console.log(`[${event.stage}] ${event.percentage}% - ${event.message}`);

  if (event.metadata) {
    if (event.metadata.processingRate) {
      // eslint-disable-next-line no-console
      console.log(`  Rate: ${event.metadata.processingRate} items/sec`);
    }
    if (event.metadata.operation) {
      // eslint-disable-next-line no-console
      console.log(`  Operation: ${event.metadata.operation}`);
    }
  }

  // Simulate WebSocket publishing delay
  await new Promise((resolve) => setTimeout(resolve, 10));
};

// Example usage function
export async function exampleProgressUsage(): Promise<void> {
  const sampleLogContent: string = `
[12:00:00] Sample log entry
[12:00:01] Another log entry
[12:00:02] Final log entry
  `;

  // eslint-disable-next-line no-console
  console.log("Starting parsing with progress tracking...");

  try {
    const report: Report = await parseLog(sampleLogContent, "example-log", {
      progress: {
        config: {
          enabled: true,
          throttleMs: 100, // Fast updates for demo
          includeProcessingRate: true,
        },
        callbacks: {
          onProgress: mockWebSocketPublisher,
          onStart: async (event: ProgressEvent) => {
            // eslint-disable-next-line no-console
            console.log("🚀 Parsing started:", event.message);
          },
          onComplete: async (event: ProgressEvent) => {
            // eslint-disable-next-line no-console
            console.log("✅ Parsing completed:", event.message);
          },
          onError: async (event: ProgressEvent) => {
            // eslint-disable-next-line no-console
            console.log("❌ Error occurred:", event.message);
          },
          onWarning: async (event: ProgressEvent) => {
            // eslint-disable-next-line no-console
            console.log("⚠️ Warning:", event.message);
          },
        },
      },
    });

    // eslint-disable-next-line no-console
    console.log("\nParsing completed successfully!");
    // eslint-disable-next-line no-console
    console.log(`Report ID: ${report.id}`);
    // eslint-disable-next-line no-console
    console.log(`Activities found: ${report.activities.length}`);
  } catch (error) {
    // eslint-disable-next-line no-console
    console.error("Parsing failed:", error);
  }
}

// Backward compatibility example
export function exampleBackwardCompatibility(): Report {
  const sampleLogContent: string = `
[12:00:00] Sample log entry
[12:00:01] Another log entry
  `;

  // eslint-disable-next-line no-console
  console.log("Testing backward compatibility...");

  // Without progress callbacks, parseLog runs synchronously
  const report: Report = parseLog(sampleLogContent, "sync-log");

  // eslint-disable-next-line no-console
  console.log("Backward compatibility test passed!");
  return report;
}

// Lambda event interface
interface LambdaEvent {
  connectionId: string;
  logContent: string;
}

// Lambda response interface
interface LambdaResponse {
  statusCode: number;
  body: string;
}

// Mock API Gateway interface
interface MockApiGateway {
  postToConnection: (params: { ConnectionId: string; Data: string }) => {
    promise: () => Promise<void>;
  };
}

// Lambda WebSocket handler example
export async function exampleLambdaHandler(
  event: LambdaEvent,
): Promise<LambdaResponse> {
  const { connectionId, logContent } = event;

  // Mock API Gateway Management API
  const mockApiGateway: MockApiGateway = {
    postToConnection: (params: { ConnectionId: string; Data: string }) => ({
      promise: async () => {
        // eslint-disable-next-line no-console
        console.log(`WebSocket → ${params.ConnectionId}: ${params.Data}`);
      },
    }),
  };

  // WebSocket publisher implementation
  const webSocketPublisher: (
    progressEvent: ProgressEvent,
  ) => Promise<void> = async (progressEvent: ProgressEvent): Promise<void> => {
    await mockApiGateway
      .postToConnection({
        ConnectionId: connectionId,
        Data: JSON.stringify(progressEvent),
      })
      .promise();
  };

  // Parse with WebSocket progress
  const report: Report = await parseLog(logContent, "lambda-log", {
    progress: {
      callbacks: {
        onProgress: webSocketPublisher,
      },
    },
  });

  return {
    statusCode: 200,
    body: JSON.stringify({ reportId: report.id, success: true }),
  };
}

// Export all examples for testing
export const examples: {
  progressUsage: () => Promise<void>;
  backwardCompatibility: () => Report;
  lambdaHandler: (event: LambdaEvent) => Promise<LambdaResponse>;
} = {
  progressUsage: exampleProgressUsage,
  backwardCompatibility: exampleBackwardCompatibility,
  lambdaHandler: exampleLambdaHandler,
};
