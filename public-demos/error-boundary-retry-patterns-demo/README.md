# Error Boundary & Retry Patterns Demo

Illustrative reference for the pattern behind the [error boundaries & retry patterns case study](../../case-studies/error-boundary-retry-patterns.html)
and its [interactive demo](../../demos/error-boundary-retry-patterns.html).

## What This Demo Shows

- Sizing an error boundary to one independently-fetched widget instead of a whole screen, so a render bug in one widget can't unmount its siblings
- Classifying a failure as retryable or non-retryable *before* deciding whether to retry it — a 401 fails fast instead of burning the retry budget
- Capped exponential backoff with jitter, so retries from many widgets (or many app instances) don't all land on the server at the same instant

## Included Sample Files

- `src/useRetryableFetch.ts` — a hook that fetches, classifies any failure, and retries retryable failures with `base * 2^(attempt-1)` backoff (jittered, capped) until success or `maxAttempts`; exports `classifyError()` on its own so the retryable/non-retryable call is unit-testable
- `src/WidgetErrorBoundary.tsx` — a boundary sized to one widget, with a manual "Retry" affordance and a `componentDidCatch` hook that always reports to crash monitoring, so a nice fallback never quietly hides a real defect
- `src/types.ts` — the shared `FetchState`, `RetryConfig` and `ClassifiedError` types

## Design Rules

- Place error boundaries at the size of the thing that's actually safe to lose — one per independently-fetched, independently-useful unit, not one per screen and not one per small component either.
- Classify before retrying: 4xx (other than 408/429) is a client problem a retry can't fix; timeouts, connection drops and 5xx are worth retrying.
- Jitter the backoff delay (roughly ±50%) so simultaneous failures don't resynchronize into a retry spike against a recovering server.
- A caught render error or an exhausted retry is not a dead end — give both a visible manual retry path instead of requiring a full app restart.
- Every boundary that catches reports to crash monitoring on catch; a fallback UI should never be the only place a real bug gets recorded.

## Why This Exists

This demo is intentionally public-safe: a small, illustrative reference for the error-boundary/retry pattern,
not a specific client's production code or confidential implementation.
