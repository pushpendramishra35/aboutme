# Optimistic Updates & Rollback Demo

Illustrative reference for the pattern behind the [optimistic updates case study](../../case-studies/optimistic-updates-rollback.html)
and its [interactive demo](../../demos/optimistic-updates-rollback.html).

## What This Demo Shows

- Applying a local change immediately, while keeping a snapshot to restore on failure
- Tracking each optimistic change as real state (`pending` &rarr; `committed` / `rolled_back`), not just a boolean
- Reconciling against the server's response on success, and rolling back to the snapshot &mdash; not a guess &mdash; on failure

## Included Sample Files

- `src/useOptimisticMutation.ts` &mdash; a small hook that applies an update locally, tracks its status, and restores the snapshot on failure
- `src/LikeButton.tsx` &mdash; a like control built on the hook, with a pending indicator and rollback feedback
- `src/types.ts` &mdash; the shared mutation/status types

## Design Rules

- Snapshot the exact previous value before applying an optimistic update; rollback is a restore, not an inverse guess.
- Give every optimistic change an id and a status so a second tap on the same control can be coalesced instead of racing the first request.
- Reconcile successful responses against the server's value, not just against "the UI already shows the right thing."
- Reserve optimistic updates for actions that are cheap to be wrong about and quick to correct &mdash; keep payments and destructive actions pessimistic.

## Why This Exists

This demo is intentionally public-safe: a small, illustrative reference for the optimistic-update-and-rollback
approach, not a specific client's production code or confidential implementation.
