export type FailureClass = "retryable" | "non-retryable";

export interface ClassifiedError {
  message: string;
  /** HTTP status when the failure came from a response, undefined for network-level errors. */
  status?: number;
  classification: FailureClass;
}

export interface RetryConfig {
  /** Maximum attempts before giving up, including the first. */
  maxAttempts: number;
  /** Base delay in ms; actual delay is base * 2^(attempt-1). */
  baseDelayMs: number;
  /** Upper bound so backoff doesn't grow unbounded on a long outage. */
  maxDelayMs: number;
  /** Randomize each delay by roughly +/-50% to avoid synchronized retries. */
  jitter: boolean;
}

export type FetchState<T> =
  | { status: "idle" }
  | { status: "loading"; attempt: number }
  | { status: "retrying"; attempt: number; waitMs: number; lastError: ClassifiedError }
  | { status: "success"; data: T; attempt: number }
  | { status: "failed"; attempt: number; error: ClassifiedError };
