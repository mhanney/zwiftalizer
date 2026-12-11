enum ZpErrorType {
  TIMEOUT = "timeout",
  SYNC_FAILURE = "sync_failure",
  DECRYPTION_ERROR = "decryption_error",
  STATUS_FAILURE = "status_failure",
}

interface ZpError {
  timestamp: number;
  deviceName: string;
  errorType: ZpErrorType;
  metadata?: {
    objectId?: number;
    attempts?: number;
    message?: string;
  };
}

export { ZpError, ZpErrorType };
