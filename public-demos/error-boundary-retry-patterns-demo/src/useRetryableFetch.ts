import { useCallback, useEffect, useRef, useState } from "react";
import type { ClassifiedError, FetchState, RetryConfig } from "./types";

const DEFAULT_CONFIG: RetryConfig = {
  maxAttempts: 3,
  baseDelayMs: 400,
  maxDelayMs: 8000,
  jitter: true,
};

/**
 * Maps a raw error to retryable/non-retryable so the hook never retries a
 * request that can't be fixed by trying again. Kept separate and exported so
 * it's unit-testable without mounting anything.
 */
export function classifyError(err: unknown): ClassifiedError {
  const status = (err as { status?: number } | null)?.status;
  const message = err instanceof Error ? err.message : "Request failed";

  // 4xx (except 408/429) is a client problem a retry won't fix.
  if (status && status >= 400 && status < 500 && status !== 408 && status !== 429) {
    return { message, status, classification: "non-retryable" };
  }
  return { message, status, classification: "retryable" };
}

function backoffDelay(attempt: number, config: RetryConfig): number {
  const raw = Math.min(config.maxDelayMs, config.baseDelayMs * 2 ** (attempt - 1));
  if (!config.jitter) return raw;
  return Math.round(raw * (0.5 + Math.random() * 0.5));
}

/**
 * Fetches once, and on a retryable failure keeps retrying with capped
 * exponential backoff and jitter until it succeeds or maxAttempts is spent.
 * A non-retryable failure (e.g. a 401) fails on the first attempt instead of
 * burning the retry budget.
 */
export function useRetryableFetch<T>(
  fetcher: () => Promise<T>,
  config: Partial<RetryConfig> = {}
) {
  const cfg: RetryConfig = { ...DEFAULT_CONFIG, ...config };
  const [state, setState] = useState<FetchState<T>>({ status: "idle" });
  const timerRef = useRef<ReturnType<typeof setTimeout>>();
  const mountedRef = useRef(true);

  useEffect(() => {
    return () => {
      mountedRef.current = false;
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  const attempt = useCallback(
    async (n: number) => {
      setState({ status: "loading", attempt: n });
      try {
        const data = await fetcher();
        if (!mountedRef.current) return;
        setState({ status: "success", data, attempt: n });
      } catch (err) {
        if (!mountedRef.current) return;
        const classified = classifyError(err);

        if (classified.classification === "non-retryable" || n >= cfg.maxAttempts) {
          setState({ status: "failed", attempt: n, error: classified });
          return;
        }

        const waitMs = backoffDelay(n, cfg);
        setState({ status: "retrying", attempt: n, waitMs, lastError: classified });
        timerRef.current = setTimeout(() => attempt(n + 1), waitMs);
      }
    },
    [fetcher, cfg.maxAttempts, cfg.baseDelayMs, cfg.maxDelayMs, cfg.jitter]
  );

  const run = useCallback(() => attempt(1), [attempt]);

  return { state, run };
}
